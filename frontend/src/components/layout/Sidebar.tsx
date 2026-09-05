import { NavLink } from "react-router-dom";
import { useState } from "react";
import {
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
  ChevronsLeft,
  ChevronsRight,
  Settings,
  UserCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { BrandMark } from "@/components/shared/BrandMark";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/app/create", label: "Create QR", icon: QrCode },
      { to: "/app/qr-codes", label: "My QR Codes", icon: FolderOpen },
      { to: "/app/dynamic-qr", label: "Dynamic QR", icon: Radio },
    ],
  },
  {
    label: "Insights & tools",
    items: [
      { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
      { to: "/app/campaigns", label: "Campaigns", icon: Megaphone },
      { to: "/app/bulk", label: "Bulk Generator", icon: Layers },
      { to: "/app/templates", label: "Templates", icon: BookMarked },
    ],
  },
  {
    label: "Brand & team",
    items: [
      { to: "/app/brand-kit", label: "Brand Kit", icon: Palette },
      { to: "/app/team", label: "Team", icon: Users },
      { to: "/app/ai-assistant", label: "AI Assistant", icon: Sparkles },
    ],
  },
];

const BOTTOM_ITEMS = [
  { to: "/app/profile", label: "Profile", icon: UserCircle },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <TooltipProvider delayDuration={200}>
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-border bg-card h-screen sticky top-0 transition-[width] duration-300 motion-standard",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="flex items-center gap-2 px-4 h-16 border-b border-border shrink-0">
          <BrandMark showName={!collapsed} compact />
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto scrollbar-thin py-4 px-2.5 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">{group.label}</p>}
              {group.items.map((item) => (
                <NavItem key={item.to} item={item} collapsed={collapsed} />
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-border py-3 px-2.5 space-y-1">
          {BOTTOM_ITEMS.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} />
          ))}
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors duration-200 motion-standard"
          >
            {collapsed ? <ChevronsRight className="h-4.5 w-4.5" size={18} /> : <ChevronsLeft className="h-4.5 w-4.5" size={18} />}
            {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}

function NavItem({ item, collapsed }: { item: { to: string; label: string; icon: any }; collapsed: boolean }) {
  const Icon = item.icon;
  const link = (
    <NavLink
      to={item.to}
      end={item.to === "/app/dashboard"}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-[background-color,color,transform] duration-200 motion-standard",
          isActive
            ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary-600"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        )
      }
    >
      <Icon className="h-4.5 w-4.5 shrink-0" size={18} />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}
