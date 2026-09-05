import { useEffect, useState } from "react";
import { PageHeader, StatCard } from "@/components/shared/PageHelpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboardApi } from "@/services/api";
import { formatNumber } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { Scan, Users2, TrendingUp, Calendar } from "lucide-react";

const COLORS = ["#4F46E5", "#7C3AED", "#16A34A", "#D97706", "#DC2626", "#0891B2"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.summary().then(setData).finally(() => setLoading(false));
  }, []);

  const analytics = data?.analytics;

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Real scan performance across all of your QR codes." />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Scans" value={formatNumber(analytics?.totalScans ?? 0)} icon={Scan} trend="Last 30 days" />
          <StatCard label="Unique Visitors" value={formatNumber(analytics?.uniqueVisitors ?? 0)} icon={Users2} trend="Last 30 days" />
          <StatCard label="Avg Daily Scans" value={analytics?.avgDailyScans ?? 0} icon={TrendingUp} />
          <StatCard label="Peak Day" value={analytics?.peakDay || "—"} icon={Calendar} />
        </div>
      )}

      <Card className="mb-6">
        <CardHeader><CardTitle>Scan Timeline</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="skeleton h-72 rounded-lg" />
          ) : analytics?.daily.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.daily}>
                <defs>
                  <linearGradient id="analyticsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="#4F46E5" strokeWidth={2.5} fill="url(#analyticsGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
              No scan data yet. Analytics will populate as your dynamic QR codes get scanned.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <BreakdownCard title="Device Distribution" data={analytics?.deviceBreakdown} loading={loading} />
        <BreakdownCard title="Browser Distribution" data={analytics?.browserBreakdown} loading={loading} />
        <BreakdownCard title="OS Distribution" data={analytics?.osBreakdown} loading={loading} />
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Geographic Distribution</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="skeleton h-40 rounded-lg" />
          ) : analytics?.countryBreakdown?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {analytics.countryBreakdown.slice(0, 8).map((c: any, i: number) => (
                <div key={c.label} className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">{c.label}</p>
                  <p className="text-lg font-bold" style={{ color: COLORS[i % COLORS.length] }}>{c.count}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">
              No geographic data yet — this populates from CDN/proxy headers when available, and is never fabricated.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function BreakdownCard({ title, data, loading }: { title: string; data?: { label: string; count: number }[]; loading: boolean }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent>
        {loading ? (
          <div className="skeleton h-48 rounded-lg" />
        ) : data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-14">No data yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
