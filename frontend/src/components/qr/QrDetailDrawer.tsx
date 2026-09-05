import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { QrSvgPreview } from "@/components/qr/QrPreview";
import { qrApi } from "@/services/qrApi";
import { QrCode } from "@/types";
import { formatDateTime, relativeTime } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { Download, ExternalLink, History, RotateCcw, Share2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export function QrDetailDrawer({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const [qr, setQr] = useState<QrCode | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [newDestination, setNewDestination] = useState("");
  const [savingDestination, setSavingDestination] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    const [qrRes, svgRes, versionsRes, historyRes] = await Promise.all([
      qrApi.get(id),
      qrApi.getSvg(id),
      qrApi.listVersions(id).catch(() => ({ versions: [] })),
      qrApi.history(id),
    ]);
    setQr(qrRes.qr);
    setSvg(svgRes.svg);
    setVersions(versionsRes.versions);
    setHistory(historyRes.events);
    if (qrRes.qr.mode === "DYNAMIC") {
      const analyticsRes = await qrApi.analytics(id);
      setAnalytics((analyticsRes as any).analytics);
    }
  }

  async function handleUpdateDestination() {
    if (!newDestination.trim()) return;
    setSavingDestination(true);
    try {
      await qrApi.updateDestination(id, newDestination.trim());
      toast({ variant: "success", title: "Destination updated" });
      setNewDestination("");
      load();
      onChanged();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't update destination", description: err?.message });
    } finally {
      setSavingDestination(false);
    }
  }

  async function handleRestoreVersion(versionId: string) {
    await qrApi.restoreVersion(id, versionId);
    toast({ variant: "success", title: "Version restored" });
    load();
    onChanged();
  }

  function handleDownload(format: string) {
    const url = qrApi.exportUrl(id, format);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${qr?.name || "qrcode"}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleShare() {
    const redirectUrl = `${window.location.origin.replace("5173", "4000")}/q/${id}`;
    await qrApi.share(id);
    if (navigator.share && qr?.mode === "DYNAMIC") {
      navigator.share({ title: qr.name, url: redirectUrl }).catch(() => {});
    } else {
      navigator.clipboard.writeText(qr?.mode === "DYNAMIC" ? redirectUrl : qr?.content?.url || "");
      toast({ title: "Link copied to clipboard" });
    }
  }

  if (!qr) return null;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {qr.name}
            <Badge variant={qr.status === "ACTIVE" ? "success" : "warning"}>{qr.status}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid sm:grid-cols-[160px_1fr] gap-5">
          <div className="rounded-xl border border-border bg-secondary/30 p-3">
            <QrSvgPreview svg={svg} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge variant="outline">{qr.type}</Badge>
              <Badge variant="secondary">{qr.mode}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Created {formatDateTime(qr.createdAt)}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => handleDownload("png")}><Download className="h-3.5 w-3.5" /> PNG</Button>
              <Button size="sm" variant="outline" onClick={() => handleDownload("svg")}><Download className="h-3.5 w-3.5" /> SVG</Button>
              <Button size="sm" variant="outline" onClick={() => handleDownload("pdf")}><Download className="h-3.5 w-3.5" /> PDF</Button>
              <Button size="sm" variant="outline" onClick={handleShare}><Share2 className="h-3.5 w-3.5" /> Share</Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue={qr.mode === "DYNAMIC" ? "destination" : "history"} className="mt-2">
          <TabsList className="w-full grid grid-cols-3">
            {qr.mode === "DYNAMIC" && <TabsTrigger value="destination">Destination</TabsTrigger>}
            {qr.mode === "DYNAMIC" && <TabsTrigger value="analytics">Analytics</TabsTrigger>}
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          {qr.mode === "DYNAMIC" && (
            <TabsContent value="destination" className="space-y-4">
              <div className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground mb-1">This QR image always points to:</p>
                <div className="flex items-center gap-2 text-sm font-mono">
                  <ExternalLink className="h-3.5 w-3.5 text-primary-600 shrink-0" />
                  <span className="truncate">{window.location.origin.replace("5173", "4000")}/q/{qr.id}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Input placeholder="https://new-destination.com" value={newDestination} onChange={(e) => setNewDestination(e.target.value)} />
                <Button onClick={handleUpdateDestination} loading={savingDestination}>Update</Button>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" /> Version History
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                  {versions.map((v) => (
                    <div key={v.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-semibold">v{v.versionNo}</span>{" "}
                        <span className="truncate text-muted-foreground">{v.url}</span>
                        <p className="text-[10px] text-muted-foreground">{relativeTime(v.createdAt)}</p>
                      </div>
                      {v.versionNo !== versions[0]?.versionNo && (
                        <Button size="sm" variant="ghost" onClick={() => handleRestoreVersion(v.id)}>
                          <RotateCcw className="h-3 w-3" /> Restore
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          )}

          {qr.mode === "DYNAMIC" && (
            <TabsContent value="analytics">
              {analytics && analytics.totalScans > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <Card><CardContent className="p-3 text-center"><p className="text-xl font-bold">{analytics.totalScans}</p><p className="text-[11px] text-muted-foreground">Total Scans</p></CardContent></Card>
                    <Card><CardContent className="p-3 text-center"><p className="text-xl font-bold">{analytics.uniqueVisitors}</p><p className="text-[11px] text-muted-foreground">Unique</p></CardContent></Card>
                    <Card><CardContent className="p-3 text-center"><p className="text-xl font-bold">{analytics.avgDailyScans}</p><p className="text-[11px] text-muted-foreground">Avg/day</p></CardContent></Card>
                  </div>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={analytics.daily}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                      <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No scans recorded yet.</p>
              )}
            </TabsContent>
          )}

          <TabsContent value="history">
            <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
              {history.map((h) => (
                <div key={h.id} className="flex items-center justify-between text-xs border-b border-border pb-2 last:border-0">
                  <span className="font-medium">{formatActionLabel(h.action)}</span>
                  <span className="text-muted-foreground">{relativeTime(h.createdAt)}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function formatActionLabel(action: string): string {
  const map: Record<string, string> = {
    CREATED: "QR code created",
    EDITED: "QR code edited",
    DOWNLOADED: "Downloaded",
    SHARED: "Shared",
    DESTINATION_CHANGED: "Destination changed",
    PAUSED: "Paused",
    ACTIVATED: "Activated",
    DELETED: "Deleted",
  };
  return map[action] || action;
}
