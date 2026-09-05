import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { templateApi } from "@/services/api";
import { Template } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { BookMarked, Copy, Trash2, Plus } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  restaurant: "Restaurant",
  business: "Business",
  event: "Event",
  product: "Product",
  marketing: "Marketing",
  social: "Social",
  wifi: "WiFi",
  contact: "Contact",
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  async function load() {
    setLoading(true);
    const res = await templateApi.list();
    setTemplates(res.templates);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDuplicate(id: string) {
    await templateApi.duplicate(id);
    toast({ variant: "success", title: "Template duplicated" });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this template?")) return;
    await templateApi.remove(id);
    toast({ variant: "success", title: "Template deleted" });
    load();
  }

  return (
    <div>
      <PageHeader
        title="Templates"
        subtitle="Save QR configurations as reusable templates."
        actions={<Button onClick={() => navigate("/app/create")}><Plus className="h-4 w-4" /> Create QR to Save as Template</Button>}
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-xl" />)}
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="No templates yet"
          description="Templates let you reuse a QR design and content structure. Create a QR code, then save it as a template from the API — or use Brand Kit defaults for consistent styling."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="h-10 w-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                    <BookMarked className="h-5 w-5 text-primary-600" />
                  </div>
                  <Badge variant="outline">{CATEGORY_LABELS[t.category] || t.category}</Badge>
                </div>
                <p className="font-semibold mt-3">{t.name}</p>
                <p className="text-xs text-muted-foreground mt-1">Type: {t.qrType}</p>
                <div className="flex gap-2 mt-4 pt-3 border-t border-border">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => handleDuplicate(t.id)}>
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(t.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
