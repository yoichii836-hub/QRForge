import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { qrApi } from "@/services/qrApi";
import { QrCode } from "@/types";
import { formatNumber, relativeTime } from "@/lib/utils";
import { Radio, Plus } from "lucide-react";
import { QrDetailDrawer } from "@/components/qr/QrDetailDrawer";

export default function DynamicQrPage() {
  const [items, setItems] = useState<QrCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState<string | null>(null);
  const navigate = useNavigate();

  async function load() {
    setLoading(true);
    const res = await qrApi.list({ mode: "DYNAMIC", pageSize: 100 });
    setItems(res.items);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <PageHeader
        title="Dynamic QR Codes"
        subtitle="Codes whose destination can be updated anytime without reprinting."
        actions={<Button onClick={() => navigate("/app/create")}><Plus className="h-4 w-4" /> Create Dynamic QR</Button>}
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-xl" />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Radio}
          title="No dynamic QR codes yet"
          description="Dynamic QR codes let you change where they point without reprinting. Create one to get started."
          actionLabel="Create Dynamic QR"
          onAction={() => navigate("/app/create")}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((qr) => (
            <Card key={qr.id} className="cursor-pointer hover:shadow-elevated transition-shadow" onClick={() => setDetailId(qr.id)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="outline">{qr.type}</Badge>
                  <Badge variant={qr.status === "ACTIVE" ? "success" : "warning"}>{qr.status}</Badge>
                </div>
                <p className="font-semibold truncate">{qr.name}</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono truncate">/q/{qr.id}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground">{relativeTime(qr.createdAt)}</span>
                  <span className="text-sm font-semibold text-primary-600">{formatNumber(qr.scanCount || 0)} scans</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {detailId && <QrDetailDrawer id={detailId} onClose={() => setDetailId(null)} onChanged={load} />}
    </div>
  );
}
