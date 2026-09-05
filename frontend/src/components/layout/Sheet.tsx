import { NavLink } from "react-router-dom";
import {
  Radio,
  Megaphone,
  Layers,
  BookMarked,
  Palette,
  Users,
  Sparkles,
  Settings,
  UserCircle,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ITEMS = [
  { to: "/app/dynamic-qr", label: "Dynamic QR", icon: Radio },
  { to: "/app/campaigns", label: "Campaigns", icon: Megaphone },
  { to: "/app/bulk", label: "Bulk Generator", icon: Layers },
  { to: "/app/templates", label: "Templates", icon: BookMarked },
  { to: "/app/brand-kit", label: "Brand Kit", icon: Palette },
  { to: "/app/team", label: "Team", icon: Users },
  { to: "/app/ai-assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/app/profile", label: "Profile", icon: UserCircle },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function Sheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>More</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-3 pt-2">
          {ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onOpenChange(false)}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border p-4 text-xs font-medium hover:bg-secondary transition-colors"
            >
              <item.icon className="h-5 w-5 text-primary-600" />
              <span className="text-center leading-tight">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
