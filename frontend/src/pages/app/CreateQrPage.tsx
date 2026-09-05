import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QrTypePicker } from "@/components/qr/QrTypePicker";
import { QrContentForm } from "@/components/qr/QrContentForm";
import { QrStylePanel } from "@/components/qr/QrStylePanel";
import { QrSvgPreview, ReadabilityBadge } from "@/components/qr/QrPreview";
import { getQrTypeDef } from "@/lib/qrTypes";
import { qrApi } from "@/services/qrApi";
import { folderApi } from "@/services/api";
import { QrStyleConfig, ReadabilityReport, Folder } from "@/types";
import { debounce } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { Download, Save, Loader2, ChevronDown } from "lucide-react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const EXPORT_FORMATS = [
  { value: "png", label: "PNG" },
  { value: "jpg", label: "JPG" },
  { value: "webp", label: "WebP" },
  { value: "svg", label: "SVG" },
  { value: "pdf", label: "PDF" },
];

export default function CreateQrPage() {
  const [name, setName] = useState("");
  const [type, setType] = useState("URL");
  const [mode, setMode] = useState<"STATIC" | "DYNAMIC">("STATIC");
  const [content, setContent] = useState<Record<string, any>>({});
  const [style, setStyle] = useState<QrStyleConfig>({
    fgColor: "#4F46E5",
    bgColor: "#FFFFFF",
    dotStyle: "square",
    eyeStyle: "square",
    errorCorrection: "M",
    frame: "none",
    logoSizePct: 20,
    margin: 4,
  });
  const [folderId, setFolderId] = useState<string>("");
  const [folders, setFolders] = useState<Folder[]>([]);

  const [svg, setSvg] = useState<string | null>(null);
  const [readability, setReadability] = useState<ReadabilityReport | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    folderApi.list().then((res) => setFolders(res.folders)).catch(() => {});
  }, []);

  const typeDef = getQrTypeDef(type);

  const fetchPreview = useCallback(
    debounce(async (t: string, c: Record<string, any>, s: QrStyleConfig) => {
      setPreviewLoading(true);
      setPreviewError(false);
      try {
        const res = await qrApi.previewDraft(t, c, s);
        setSvg(res.svg);
        setReadability(res.readability);
      } catch {
        setPreviewError(true);
      } finally {
        setPreviewLoading(false);
      }
    }, 350),
    []
  );

  useEffect(() => {
    fetchPreview(type, content, style);
  }, [type, content, style, fetchPreview]);

  useEffect(() => {
    setContent({});
    setSavedId(null);
  }, [type]);

  function handleContentChange(field: string, value: any) {
    setContent((prev) => ({ ...prev, [field]: value }));
    setSavedId(null);
  }

  function handleStyleChange(s: QrStyleConfig) {
    setStyle(s);
    setSavedId(null);
  }

  async function handleSave() {
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Name required", description: "Give your QR code a name before saving." });
      return;
    }
    const missingRequired = typeDef.fields.find((f) => f.required && !content[f.name]?.toString().trim());
    if (missingRequired) {
      toast({ variant: "destructive", title: "Missing information", description: `${missingRequired.label} is required.` });
      return;
    }

    setSaving(true);
    try {
      const res = await qrApi.create({ name, type, mode, content, style, folderId: folderId || null });
      setSavedId(res.qr.id);
      toast({ variant: "success", title: "QR code created", description: `"${name}" is ready to use.` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't save QR code", description: err?.message || "Please try again." });
    } finally {
      setSaving(false);
    }
  }

  function handleDownload(format: string) {
    if (!savedId) {
      toast({ title: "Save first", description: "Save the QR code before downloading." });
      return;
    }
    const url = qrApi.exportUrl(savedId, format);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name || "qrcode"}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div>
      <PageHeader
        title="Create QR Code"
        subtitle="Build a scannable QR code with live preview and brand-safe customization."
        actions={<Button variant="outline" onClick={() => navigate("/app/qr-codes")}>View my QR codes</Button>}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px_minmax(0,1fr)]">
        <Card className="order-1 overflow-hidden">
          <CardContent className="p-5">
            <Tabs defaultValue="type">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="type">Type & Content</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
              </TabsList>

              <TabsContent value="type" className="space-y-5">
                <div>
                  <p className="text-sm font-semibold">What are you sharing?</p>
                  <p className="mt-1 text-xs text-muted-foreground">Choose a format and add the information your audience will scan.</p>
                </div>
                <QrTypePicker value={type} onChange={setType} />
                <div className="border-t border-border pt-5">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{typeDef.label} details</p>
                  <QrContentForm fields={typeDef.fields} content={content} onChange={handleContentChange} />
                </div>
              </TabsContent>

              <TabsContent value="details" className="space-y-5">
                <div>
                  <p className="text-sm font-semibold">QR details</p>
                  <p className="mt-1 text-xs text-muted-foreground">Organize this code and decide whether its destination can change later.</p>
                </div>
                <div className="space-y-1.5">
                  <Label>QR name</Label>
                  <Input placeholder="Summer Campaign QR" value={name} onChange={(e) => { setName(e.target.value); setSavedId(null); }} />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-3">
                  <div>
                    <Label className="cursor-pointer">Dynamic QR</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Edit the destination later without reprinting.</p>
                  </div>
                  <Switch checked={mode === "DYNAMIC"} onCheckedChange={(v) => { setMode(v ? "DYNAMIC" : "STATIC"); setSavedId(null); }} />
                </div>

                <div className="space-y-1.5">
                  <Label>Folder</Label>
                  <Select value={folderId || "none"} onValueChange={(v) => setFolderId(v === "none" ? "" : v)}>
                    <SelectTrigger><SelectValue placeholder="No folder" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No folder</SelectItem>
                      {folders.map((f) => (
                        <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="order-3 space-y-4 lg:order-2">
          <Card className="sticky top-20 overflow-hidden border-primary-100 shadow-elevated dark:border-primary-900/40">
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Live preview</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Updates as you design</p>
                </div>
                {previewLoading ? <Loader2 aria-label="Updating preview" className="h-4 w-4 animate-spin text-primary-600" /> : <CheckCircle2 className="h-4 w-4 text-green-600" />}
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-5 shadow-inner sm:p-6">
                <QrSvgPreview svg={svg} />
              </div>
              {previewError && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Preview is temporarily unavailable. You can continue editing and try again.</span>
                </div>
              )}
              <ReadabilityBadge report={readability} />

              <div className="space-y-2 pt-2">
                <Button className="w-full" size="lg" onClick={handleSave} loading={saving}>
                  <Save className="h-4 w-4" /> {savedId ? "Saved" : "Save QR Code"}
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full" size="lg" disabled={!savedId}>
                      <Download className="h-4 w-4" /> Download <ChevronDown className="h-3.5 w-3.5 ml-auto" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full">
                    {EXPORT_FORMATS.map((f) => (
                      <DropdownMenuItem key={f.value} onClick={() => handleDownload(f.value)}>
                        {f.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {savedId && (
                  <Button variant="ghost" className="w-full" onClick={() => navigate(`/app/qr-codes`)}>
                    View in My QR Codes
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="order-2 lg:order-3">
          <CardContent className="p-5">
            <div className="mb-5">
              <p className="text-sm font-semibold">Customize</p>
              <p className="mt-1 text-xs text-muted-foreground">Tune the visual system without compromising scan reliability.</p>
            </div>
            <QrStylePanel style={style} onChange={handleStyleChange} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
