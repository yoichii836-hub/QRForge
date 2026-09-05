import { useLocation, useNavigate } from "react-router-dom";
import { Search, Sparkles, LogOut, User, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { useState } from "react";
import { BrandMark } from "@/components/shared/BrandMark";

const PAGE_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  create: "Create QR",
  "qr-codes": "My QR Codes",
  analytics: "Analytics",
  settings: "Settings",
};

export function Navbar() {
  const { user, logout } = useAuthStore();
  const { setPaletteOpen } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const currentPage = PAGE_TITLES[location.pathname.split("/").filter(Boolean).pop() || ""];

  const initials = user?.name
    ?.split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <div className="md:hidden shrink-0">
        <BrandMark showName={false} compact />
      </div>
      <div className="hidden lg:block min-w-32 text-sm font-semibold text-foreground">{currentPage || "QRForge"}</div>
      <button
        type="button"
        aria-label="Open search and command palette"
        onClick={() => setPaletteOpen(true)}
        className="group flex flex-1 max-w-md items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3.5 py-2 text-sm text-muted-foreground transition-[background-color,border-color,box-shadow] duration-200 motion-standard hover:border-primary-200 hover:bg-secondary focus-visible:shadow-focus-ring"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search QRForge...</span>
        <kbd className="hidden sm:inline ml-auto rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground shadow-sm">Ctrl K</kbd>
      </button>

      <div className="flex-1" />

      <Button variant="ghost" size="icon" onClick={() => navigate("/app/ai-assistant")} title="AI Assistant">
        <Sparkles className="h-5 w-5" />
      </Button>

      <NotificationBell />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="rounded-full">
            <Avatar>
              <AvatarFallback>{initials || "U"}</AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="font-semibold">{user?.name}</div>
            <div className="text-xs font-normal text-muted-foreground truncate">{user?.email}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/app/profile")}>
            <User className="h-4 w-4" /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/app/settings")}>
            <Settings className="h-4 w-4" /> Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} disabled={loggingOut}>
            <LogOut className="h-4 w-4" /> {loggingOut ? "Logging out..." : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
