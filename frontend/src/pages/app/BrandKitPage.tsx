import { useEffect, useState } from "react";
import { PageHeader, EmptyState } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { brandKitApi } from "@/services/api";
import { BrandKit } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { Palette, Plus, Trash2, Star } from "lucide-react";

export default function BrandKitPage() {
  const [kits, setKits] = useState<BrandKit[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", primaryColor: "#4F46E5", secondaryColor: "#7C3AED", defaultCta: "", isDefault: false });
  const { toast } = useToast();

  async function load() {
    setLoading(true);
    const res = await brandKitApi.list();
    setKits(res.brandKits);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate() {
    if (!form.name.trim()) {
      toast({ variant: "destructive", title: "Brand kit name is required" });
      return;
    }
    setSaving(true);
    try {
      await brandKitApi.create(form);
      toast({ variant: "success", title: "Brand kit created" });
      setDialogOpen(false);
      setForm({ name: "", primaryColor: "#4F46E5", secondaryColor: "#7C3AED", defaultCta: "", isDefault: false });
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this brand kit?")) return;
    await brandKitApi.remove(id);
    toast({ variant: "success", title: "Brand kit deleted" });
    load();
  }

  async function handleSetDefault(id: string) {
    await brandKitApi.update(id, { isDefault: true });
    load();
  }

  return (
    <div>
      <PageHeader
        title="Brand Kit"
        subtitle="Define default colors, logo, and CTA so every new QR code matches your brand."
        actions={<Button onClick={() => setDialogOpen(true)}><Plus className="h-4 w-4" /> New Brand Kit</Button>}
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)}
        </div>
      ) : kits.length === 0 ? (
        <EmptyState icon={Palette} title="No brand kits yet" description="Create a brand kit to keep your QR codes visually consistent across campaigns." actionLabel="New Brand Kit" onAction={() => setDialogOpen(true)} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kits.map((k) => (
            <Card key={k.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex gap-1.5">
                    <div className="h-8 w-8 rounded-lg border border-border" style={{ backgroundColor: k.primaryColor }} />
                    <div className="h-8 w-8 rounded-lg border border-border" style={{ backgroundColor: k.secondaryColor }} />
                  </div>
                  {k.isDefault && <Badge variant="success"><Star className="h-3 w-3 mr-1" />Default</Badge>}
                </div>
                <p className="font-semibold mt-3">{k.name}</p>
                {k.defaultCta && <p className="text-xs text-muted-foreground mt-1">CTA: "{k.defaultCta}"</p>}
                <div className="flex gap-2 mt-4 pt-3 border-t border-border">
                  {!k.isDefault && (
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => handleSetDefault(k.id)}>
                      Set as Default
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(k.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Brand Kit</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Primary Brand" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Primary color</Label>
                <div className="flex items-center gap-2 rounded-lg border border-input px-2 h-10">
                  <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-6 w-6 rounded cursor-pointer" />
                  <span className="text-xs font-mono">{form.primaryColor}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Secondary color</Label>
                <div className="flex items-center gap-2 rounded-lg border border-input px-2 h-10">
                  <input type="color" value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} className="h-6 w-6 rounded cursor-pointer" />
                  <span className="text-xs font-mono">{form.secondaryColor}</span>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Default CTA</Label>
              <Input value={form.defaultCta} onChange={(e) => setForm({ ...form, defaultCta: e.target.value })} placeholder="Scan to Connect" />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5">
              <Label className="cursor-pointer">Set as default</Label>
              <Switch checked={form.isDefault} onCheckedChange={(v) => setForm({ ...form, isDefault: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
