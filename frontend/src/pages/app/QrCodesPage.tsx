import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { qrApi } from "@/services/qrApi";
import { folderApi } from "@/services/api";
import { API_BASE } from "@/lib/apiClient";
import { QrCode, Folder } from "@/types";
import { debounce, formatNumber, relativeTime } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import {
  QrCode as QrCodeIcon,
  Search,
  MoreVertical,
  Eye,
  Copy,
  Download,
  Trash2,
  Pause,
  Play,
  BarChart3,
  FolderPlus,
  FolderOpen,
  Plus,
} from "lucide-react";
import { QrDetailDrawer } from "@/components/qr/QrDetailDrawer";

export default function QrCodesPage() {
  const [items, setItems] = useState<QrCode[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [folders, setFolders] = useState<Folder[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();

  async function loadFolders() {
    const res = await folderApi.list();
    setFolders(res.folders);
  }

  const loadQrCodes = useCallback(
    debounce(async (params: any) => {
      setLoading(true);
      try {
        const res = await qrApi.list(params);
        setItems(res.items);
        setTotal(res.total);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    loadFolders();
  }, []);

  useEffect(() => {
    loadQrCodes({
      search,
      type: typeFilter === "all" ? undefined : typeFilter,
      mode: modeFilter === "all" ? undefined : modeFilter,
      status: statusFilter === "all" ? undefined : statusFilter,
      folderId: activeFolder === "all" ? undefined : activeFolder,
      sort,
      pageSize: 100,
    });
  }, [search, typeFilter, modeFilter, statusFilter, sort, activeFolder, loadQrCodes]);

  function refresh() {
    loadQrCodes({
      search,
      type: typeFilter === "all" ? undefined : typeFilter,
      mode: modeFilter === "all" ? undefined : modeFilter,
      status: statusFilter === "all" ? undefined : statusFilter,
      folderId: activeFolder === "all" ? undefined : activeFolder,
      sort,
      pageSize: 100,
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this QR code? This cannot be undone.")) return;
    await qrApi.remove(id);
    toast({ variant: "success", title: "QR code deleted" });
    refresh();
  }

  async function handleDuplicate(id: string) {
    await qrApi.duplicate(id);
    toast({ variant: "success", title: "QR code duplicated" });
    refresh();
  }

  async function handleTogglePause(qr: QrCode) {
    await qrApi.update(qr.id, { status: qr.status === "ACTIVE" ? "PAUSED" : "ACTIVE" });
    toast({ variant: "success", title: qr.status === "ACTIVE" ? "QR code paused" : "QR code activated" });
    refresh();
  }

  function handleDownload(id: string, name: string) {
    const url = qrApi.exportUrl(id, "png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    await folderApi.create(newFolderName.trim());
    setNewFolderName("");
    setNewFolderOpen(false);
    loadFolders();
    toast({ variant: "success", title: "Folder created" });
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function handleBulkExport() {
    if (selected.size === 0) return;
    const res = await fetch(`${API_BASE}/export/selected`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem("qrforge_at")}` },
      body: JSON.stringify({ qrIds: Array.from(selected), format: "png" }),
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "qrforge-export.zip";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="My QR Codes"
        subtitle={`${total} QR code${total !== 1 ? "s" : ""}`}
        actions={
          <Button onClick={() => navigate("/app/create")}>
            <Plus className="h-4 w-4" /> Create QR Code
          </Button>
        }
      />

      <div className="grid lg:grid-cols-[220px_1fr] gap-6">
        {/* Folders sidebar */}
        <Card className="h-fit">
          <CardContent className="p-3">
            <div className="flex items-center justify-between px-2 py-1.5 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Folders</span>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setNewFolderOpen(true)}>
                <FolderPlus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <button
              onClick={() => setActiveFolder("all")}
              className={`flex items-center gap-2 w-full rounded-lg px-2.5 py-2 text-sm text-left ${activeFolder === "all" ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium" : "hover:bg-secondary"}`}
            >
              <FolderOpen className="h-4 w-4" /> All QR Codes
            </button>
            {folders.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFolder(f.id)}
                className={`flex items-center justify-between w-full rounded-lg px-2.5 py-2 text-sm text-left ${activeFolder === f.id ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium" : "hover:bg-secondary"}`}
              >
                <span className="flex items-center gap-2 truncate"><FolderOpen className="h-4 w-4 shrink-0" /> {f.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">{f.qrCount}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        <div>
          {/* Filters */}
          <div className="flex flex-wrap gap-2.5 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search QR codes..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={modeFilter} onValueChange={setModeFilter}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Mode" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Modes</SelectItem>
                <SelectItem value="STATIC">Static</SelectItem>
                <SelectItem value="DYNAMIC">Dynamic</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="PAUSED">Paused</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Sort" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="most_scans">Most Scans</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selected.size > 0 && (
            <div className="flex items-center gap-3 mb-4 rounded-lg border border-primary-200 bg-primary-50 dark:bg-primary-900/20 dark:border-primary-900 px-4 py-2.5">
              <span className="text-sm font-medium">{selected.size} selected</span>
              <Button size="sm" variant="outline" onClick={handleBulkExport}>
                <Download className="h-3.5 w-3.5" /> Export ZIP
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </div>
          )}

          {loading ? (
            <div className="grid gap-3">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={QrCodeIcon}
              title="No QR codes found"
              description="Try adjusting your filters, or create your first QR code."
              actionLabel="Create QR Code"
              onAction={() => navigate("/app/create")}
            />
          ) : (
            <div className="space-y-2.5">
              {items.map((qr) => (
                <Card key={qr.id} className="hover:shadow-card transition-shadow">
                  <CardContent className="p-3.5 flex items-center gap-3">
                    <Checkbox checked={selected.has(qr.id)} onCheckedChange={() => toggleSelect(qr.id)} />
                    <div
                      className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center shrink-0 cursor-pointer"
                      onClick={() => setDetailId(qr.id)}
                    >
                      <QrCodeIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1 cursor-pointer" onClick={() => setDetailId(qr.id)}>
                      <p className="text-sm font-medium truncate">{qr.name}</p>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <Badge variant="outline" className="text-[10px]">{qr.type}</Badge>
                        <Badge variant="secondary" className="text-[10px]">{qr.mode}</Badge>
                        <Badge variant={qr.status === "ACTIVE" ? "success" : "warning"} className="text-[10px]">{qr.status}</Badge>
                      </div>
                    </div>
                    <div className="hidden sm:block text-right shrink-0">
                      <p className="text-sm font-semibold">{formatNumber(qr.scanCount || 0)}</p>
                      <p className="text-[11px] text-muted-foreground">scans</p>
                    </div>
                    <div className="hidden md:block text-right shrink-0 text-xs text-muted-foreground w-20">
                      {relativeTime(qr.createdAt)}
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setDetailId(qr.id)}><Eye className="h-4 w-4" /> View</DropdownMenuItem>
                        {qr.mode === "DYNAMIC" && (
                          <DropdownMenuItem onClick={() => navigate("/app/dynamic-qr")}><BarChart3 className="h-4 w-4" /> Analytics</DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleDownload(qr.id, qr.name)}><Download className="h-4 w-4" /> Download PNG</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(qr.id)}><Copy className="h-4 w-4" /> Duplicate</DropdownMenuItem>
                        {qr.mode === "DYNAMIC" && (
                          <DropdownMenuItem onClick={() => handleTogglePause(qr)}>
                            {qr.status === "ACTIVE" ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Activate</>}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDelete(qr.id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New folder</DialogTitle>
          </DialogHeader>
          <Input placeholder="Folder name" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFolderOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateFolder}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {detailId && <QrDetailDrawer id={detailId} onClose={() => setDetailId(null)} onChanged={refresh} />}
    </div>
  );
}
