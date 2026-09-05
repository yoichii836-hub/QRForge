import { QR_TYPE_CATEGORIES, QR_TYPE_DEFS } from "@/lib/qrTypes";
import { cn } from "@/lib/utils";

export function QrTypePicker({ value, onChange }: { value: string; onChange: (type: string) => void }) {
  return (
    <div className="space-y-6" aria-label="QR code type">
      {QR_TYPE_CATEGORIES.map((category) => {
        const items = QR_TYPE_DEFS.filter((t) => t.category === category);
        return (
          <section key={category} aria-labelledby={`qr-category-${category}`}>
            <p id={`qr-category-${category}`} className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{category}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {items.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => onChange(t.value)}
                  aria-pressed={value === t.value}
                  className={cn(
                    "group flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-[11px] font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 motion-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    value === t.value
                      ? "border-primary-600 bg-primary-50 text-primary-700 shadow-soft dark:bg-primary-900/30 dark:text-primary-300"
                      : "border-border text-muted-foreground hover:-translate-y-0.5 hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <t.icon className="h-5 w-5 transition-transform duration-200 group-hover:scale-105" />
                  <span className="text-center leading-tight">{t.label}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
