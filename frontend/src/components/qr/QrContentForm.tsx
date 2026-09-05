import { QrTypeField } from "@/lib/qrTypes";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function QrContentForm({
  fields,
  content,
  onChange,
}: {
  fields: QrTypeField[];
  content: Record<string, any>;
  onChange: (name: string, value: any) => void;
}) {
  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.name} className="space-y-1.5">
          {field.type !== "checkbox" && (
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
          )}

          {field.type === "textarea" && (
            <Textarea
              id={field.name}
              placeholder={field.placeholder}
              value={content[field.name] || ""}
              onChange={(e) => onChange(field.name, e.target.value)}
              rows={3}
            />
          )}

          {field.type === "select" && (
            <Select value={content[field.name] || field.options?.[0]?.value} onValueChange={(v) => onChange(field.name, v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {field.type === "checkbox" && (
            <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5">
              <Label htmlFor={field.name} className="cursor-pointer">
                {field.label}
              </Label>
              <Switch
                id={field.name}
                checked={!!content[field.name]}
                onCheckedChange={(checked) => onChange(field.name, checked)}
              />
            </div>
          )}

          {field.type === "date" && (
            <Input
              id={field.name}
              type="datetime-local"
              value={content[field.name] || ""}
              onChange={(e) => onChange(field.name, e.target.value)}
            />
          )}

          {["text", "url", "email", "tel"].includes(field.type) && (
            <Input
              id={field.name}
              type={field.type}
              placeholder={field.placeholder}
              value={content[field.name] || ""}
              onChange={(e) => onChange(field.name, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
