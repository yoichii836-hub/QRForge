import { QrStyleConfig } from "@/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { qrApi } from "@/services/qrApi";
import { useToast } from "@/components/ui/use-toast";

const DOT_STYLES = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "dots", label: "Dots" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy Rounded" },
  { value: "extra-rounded", label: "Extra Rounded" },
];

const EYE_STYLES = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
];

const FRAME_STYLES = [
  { value: "none", label: "None" },
  { value: "simple", label: "Simple" },
  { value: "rounded", label: "Rounded" },
  { value: "label-bottom", label: "Label Bottom" },
  { value: "label-top", label: "Label Top" },
];

const ERROR_CORRECTION = [
  { value: "L", label: "L — Low (7%)" },
  { value: "M", label: "M — Medium (15%)" },
  { value: "Q", label: "Q — Quartile (25%)" },
  { value: "H", label: "H — High (30%)" },
];

export function QrStylePanel({ style, onChange }: { style: QrStyleConfig; onChange: (style: QrStyleConfig) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  function set<K extends keyof QrStyleConfig>(key: K, value: QrStyleConfig[K]) {
    onChange({ ...style, [key]: value });
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await qrApi.uploadLogo(file);
      set("logoDataUrl", res.dataUrl);
      if (!style.errorCorrection || style.errorCorrection === "L") {
        set("errorCorrection", "H");
      }
    } catch {
      toast({ variant: "destructive", title: "Upload failed", description: "Could not upload the logo. Try a smaller PNG/JPG/WebP." });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-7">
      <section className="space-y-3" aria-labelledby="style-colors">
        <p id="style-colors" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Colors</p>
        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Foreground" value={style.fgColor || "#111827"} onChange={(v) => set("fgColor", v)} />
          <ColorField label="Background" value={style.bgColor || "#FFFFFF"} onChange={(v) => set("bgColor", v)} />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-3.5 py-2.5">
          <Label className="cursor-pointer text-sm">Use gradient</Label>
          <Switch checked={!!style.useGradient} onCheckedChange={(v) => set("useGradient", v)} />
        </div>
        {style.useGradient && <ColorField label="Gradient to" value={style.gradientTo || "#7C3AED"} onChange={(v) => set("gradientTo", v)} />}
      </section>

      <section className="space-y-3" aria-labelledby="style-shape">
        <p id="style-shape" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Shape</p>
        <div className="space-y-1.5">
          <Label>Dot style</Label>
          <Select value={style.dotStyle || "square"} onValueChange={(v) => set("dotStyle", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{DOT_STYLES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Eye style</Label>
          <Select value={style.eyeStyle || "square"} onValueChange={(v) => set("eyeStyle", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{EYE_STYLES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="style-logo">
        <p id="style-logo" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Logo</p>
        {style.logoDataUrl ? (
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <img src={style.logoDataUrl} alt="Logo" className="h-10 w-10 rounded-md object-cover" />
            <div className="flex-1 text-xs text-muted-foreground">Logo added</div>
            <Button size="icon" variant="ghost" onClick={() => set("logoDataUrl", null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => fileRef.current?.click()} loading={uploading}>
            <Upload className="h-4 w-4" /> Upload logo
          </Button>
        )}
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={handleLogoUpload} />
        {style.logoDataUrl && (
          <div className="space-y-1.5">
            <Label>Logo size ({style.logoSizePct || 20}%)</Label>
            <Slider min={5} max={35} step={1} value={[style.logoSizePct || 20]} onValueChange={([v]) => set("logoSizePct", v)} />
          </div>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="style-frame">
        <p id="style-frame" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Frame & CTA</p>
        <div className="space-y-1.5">
          <Label>Frame style</Label>
          <Select value={style.frame || "none"} onValueChange={(v) => set("frame", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{FRAME_STYLES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {style.frame !== "none" && (
          <div className="space-y-1.5">
            <Label>CTA text</Label>
            <Input placeholder="Scan to View Menu" value={style.label || ""} onChange={(e) => set("label", e.target.value)} maxLength={40} />
          </div>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="style-correction">
        <p id="style-correction" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Error correction</p>
        <Select value={style.errorCorrection || "M"} onValueChange={(v) => set("errorCorrection", v as any)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{ERROR_CORRECTION.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">H provides higher recovery tolerance and is recommended when using a logo.</p>
      </section>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2 rounded-lg border border-input px-2 h-10">
        <input aria-label={`${label} color`} type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent" />
        <input
          aria-label={`${label} hex value`}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent text-sm font-mono outline-none focus-visible:ring-0"
        />
      </div>
    </div>
  );
}
