import { NavLink } from "react-router-dom";
import { LayoutDashboard, QrCode, FolderOpen, BarChart3, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Sheet } from "@/components/layout/Sheet";

const MOBILE_ITEMS = [
  { to: "/app/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/app/create", label: "Create", icon: QrCode },
  { to: "/app/qr-codes", label: "My QRs", icon: FolderOpen },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
];

export function MobileNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav aria-label="Mobile navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {MOBILE_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-[color,transform] duration-200 motion-standard",
                  isActive ? "text-primary-600" : "text-muted-foreground"
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            aria-label="Open more navigation options"
            onClick={() => setMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none"
          >
            <Menu className="h-5 w-5" />
            More
          </button>
        </div>
      </nav>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen} />
    </>
  );
}
