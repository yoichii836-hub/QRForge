import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/PageHelpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useThemeStore } from "@/store/themeStore";
import { billingApi, workspaceApi } from "@/services/api";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

export default function SettingsPage() {
  const { theme, setTheme } = useThemeStore();
  const [plans, setPlans] = useState<any>(null);
  const [workspace, setWorkspace] = useState<any>(null);
  const [changingPlan, setChangingPlan] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    billingApi.plans().then((res: any) => setPlans(res.plans));
    workspaceApi.list().then((res) => setWorkspace(res.workspaces[0] || null));
  }, []);

  async function handleChangePlan(plan: string) {
    if (!workspace) {
      toast({ title: "Create a workspace first", description: "Plans are managed at the workspace level." });
      return;
    }
    setChangingPlan(true);
    try {
      const res: any = await billingApi.changePlan(workspace.id, plan);
      toast({ variant: "success", title: "Plan updated", description: res.message });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't change plan", description: err?.message });
    } finally {
      setChangingPlan(false);
    }
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account, appearance, and workspace preferences." />

      <Tabs defaultValue="appearance">
        <TabsList>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="qr-defaults">QR Defaults</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <Card className="max-w-xl">
            <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-3 gap-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Monitor },
              ].map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value as any)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors",
                    theme === t.value ? "border-primary-600 bg-primary-50 dark:bg-primary-900/30" : "border-border hover:bg-secondary"
                  )}
                >
                  <t.icon className="h-5 w-5" />
                  {t.label}
                </button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qr-defaults">
          <Card className="max-w-xl">
            <CardHeader><CardTitle>Default QR Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Default styling is managed through Brand Kits — set one as default and it will be suggested for new QR codes.
              </p>
              <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-3">
                <div>
                  <Label>High error correction by default</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">Recommended when you frequently add logos.</p>
                </div>
                <Switch defaultChecked={false} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <div className="grid sm:grid-cols-3 gap-4 max-w-3xl">
            {plans && Object.entries(plans).map(([key, plan]: [string, any]) => (
              <Card key={key} className={cn(workspace?.plan === key && "border-primary-600 ring-1 ring-primary-600")}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{plan.name}</p>
                    {workspace?.plan === key && <Badge variant="success"><Check className="h-3 w-3 mr-1" />Current</Badge>}
                  </div>
                  <p className="text-2xl font-bold mt-2">${plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                  <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    {plan.features.map((f: string) => (
                      <li key={f} className="flex items-start gap-1.5"><Check className="h-3 w-3 mt-0.5 text-green-600 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  {workspace?.plan !== key && (
                    <Button variant="outline" className="w-full mt-4" size="sm" onClick={() => handleChangePlan(key)} loading={changingPlan}>
                      Switch to {plan.name}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4 max-w-xl">
            Demo mode: plan changes are applied immediately with no payment processed. Stripe integration is architecture-ready — see docs/BILLING.md.
          </p>
        </TabsContent>

        <TabsContent value="privacy">
          <Card className="max-w-xl">
            <CardHeader><CardTitle>Privacy</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>QRForge analytics never collect names, emails, or exact personal identifiers from scans. IP addresses are hashed, never stored in raw form.</p>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm">Export My Data</Button>
                <Button variant="outline" size="sm" className="text-destructive">Delete Account</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
