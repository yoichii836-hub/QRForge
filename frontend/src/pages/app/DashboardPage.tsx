import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, StatCard, EmptyState, CardSkeleton } from "@/components/shared/PageHelpers";
import { dashboardApi } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { formatNumber, relativeTime } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { QrCode, Radio, Scan, Users2, Megaphone, Layers, BarChart3, Plus, RefreshCw } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  function loadDashboard() {
    setLoading(true);
    setError(false);
    dashboardApi
      .summary()
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}, ${user?.name?.split(" ")[0] || "there"}`}
        subtitle="A clear view of your QR activity, campaigns, and performance."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => navigate("/app/create")}><Plus className="h-4 w-4" /> Create QR Code</Button>
            <Button variant="outline" onClick={() => navigate("/app/analytics")}><BarChart3 className="h-4 w-4" /> View Analytics</Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2.5">
        <Button variant="outline" onClick={() => navigate("/app/create")}><Radio className="h-4 w-4" /> Dynamic QR</Button>
        <Button variant="outline" onClick={() => navigate("/app/bulk")}><Layers className="h-4 w-4" /> Bulk Generate</Button>
      </div>

      {error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400">!</div>
            <h2 className="font-semibold">Dashboard data is unavailable</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">We could not load your latest activity. Your QR codes are safe—try again in a moment.</p>
            <Button variant="outline" className="mt-5" onClick={loadDashboard}><RefreshCw className="h-4 w-4" /> Try again</Button>
          </CardContent>
        </Card>
      ) : loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <StatCard label="Total QR Codes" value={data?.stats.totalQrCodes ?? 0} icon={QrCode} />
          <StatCard label="Active QR Codes" value={data?.stats.activeQrCodes ?? 0} icon={Radio} />
          <StatCard label="Total Scans" value={formatNumber(data?.stats.totalScans ?? 0)} icon={Scan} />
          <StatCard label="Unique Scans" value={formatNumber(data?.stats.uniqueScans ?? 0)} icon={Users2} />
          <StatCard label="Active Campaigns" value={data?.stats.activeCampaigns ?? 0} icon={Megaphone} />
        </div>
      )}

      {!error && <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Scan Trends (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="skeleton h-64 rounded-lg" />
            ) : data?.analytics.daily.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data.analytics.daily}>
                  <defs>
                    <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="#4F46E5" strokeWidth={2} fill="url(#scanGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                No scans yet — create a dynamic QR code and share it to see activity here.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top QR Codes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)
            ) : data?.analytics.topQrCodes.length > 0 ? (
              data.analytics.topQrCodes.map((qr: any) => (
                <div key={qr.id} className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{qr.name}</p>
                    <Badge variant="outline" className="mt-1 text-[10px]">{qr.type}</Badge>
                  </div>
                  <span className="text-sm font-semibold text-primary-600 shrink-0">{formatNumber(qr.scans)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No QR codes yet.</p>
            )}
          </CardContent>
        </Card>
      </div>}

      {!error && <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent QR Codes</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate("/app/qr-codes")}>View all</Button>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : data?.recentQrCodes.length === 0 ? (
          <EmptyState
            icon={QrCode}
            title="No QR codes yet"
            description="Create your first QR code to get started."
            actionLabel="Create QR Code"
            onAction={() => navigate("/app/create")}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.recentQrCodes.map((qr: any) => (
              <Card key={qr.id} className="hover:shadow-elevated transition-shadow cursor-pointer" onClick={() => navigate("/app/qr-codes")}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-11 w-11 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
                    <QrCode className="h-5 w-5 text-primary-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{qr.name}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Badge variant="outline" className="text-[10px]">{qr.type}</Badge>
                      <Badge variant={qr.status === "ACTIVE" ? "success" : "warning"} className="text-[10px]">{qr.status}</Badge>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold">{qr.scans}</p>
                    <p className="text-[10px] text-muted-foreground">{relativeTime(qr.createdAt)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>}
    </div>
  );
}
