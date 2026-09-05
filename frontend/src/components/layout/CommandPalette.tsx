import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Search,
  LayoutDashboard,
  QrCode,
  FolderOpen,
  Radio,
  BarChart3,
  Megaphone,
  Layers,
  BookMarked,
  Palette,
  Users,
  Sparkles,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";

const DESTINATIONS = [
  { label: "Dashboard", to: "/app/dashboard", icon: LayoutDashboard, keywords: "home overview" },
  { label: "Create QR Code", to: "/app/create", icon: QrCode, keywords: "new generate" },
  { label: "My QR Codes", to: "/app/qr-codes", icon: FolderOpen, keywords: "manage list" },
  { label: "Dynamic QR", to: "/app/dynamic-qr", icon: Radio, keywords: "redirect destination" },
  { label: "Analytics", to: "/app/analytics", icon: BarChart3, keywords: "scans charts stats" },
  { label: "Campaigns", to: "/app/campaigns", icon: Megaphone, keywords: "marketing" },
  { label: "Bulk Generator", to: "/app/bulk", icon: Layers, keywords: "csv batch" },
  { label: "Templates", to: "/app/templates", icon: BookMarked, keywords: "reusable" },
  { label: "Brand Kit", to: "/app/brand-kit", icon: Palette, keywords: "logo colors" },
  { label: "Team", to: "/app/team", icon: Users, keywords: "workspace members roles" },
  { label: "AI Assistant", to: "/app/ai-assistant", icon: Sparkles, keywords: "help chat" },
  { label: "Settings", to: "/app/settings", icon: Settings, keywords: "preferences" },
];

export function CommandPalette() {
  const { paletteOpen: open, setPaletteOpen: setOpen } = useUIStore();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, setOpen]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return DESTINATIONS;
    return DESTINATIONS.filter(
      (d) => d.label.toLowerCase().includes(normalizedQuery) || d.keywords.includes(normalizedQuery)
    );
  }, [query]);

  useEffect(() => setActiveIndex(0), [query, open]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      navigate(filtered[activeIndex].to);
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent aria-describedby={undefined} className="top-[16%] max-w-xl gap-0 overflow-hidden rounded-xl border-border p-0 translate-y-0">
        <div className="flex items-center gap-3 border-b border-border bg-card px-4">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            autoFocus
            placeholder="Search QRForge — dashboard, create, analytics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="border-0 shadow-none focus-visible:ring-0 px-0"
          />
          <kbd className="hidden sm:inline text-[10px] font-mono text-muted-foreground border border-border rounded px-1.5 py-0.5">ESC</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto scrollbar-thin bg-card p-2">
          {filtered.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No destinations found for “{query}”.</p>}
          {filtered.map((item, i) => (
            <button
              key={item.to}
              onClick={() => {
                navigate(item.to);
                setOpen(false);
                setQuery("");
              }}
              onMouseEnter={() => setActiveIndex(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors text-left",
                i === activeIndex ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300" : "hover:bg-secondary"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
