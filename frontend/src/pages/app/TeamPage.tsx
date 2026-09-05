import { useEffect, useState } from "react";
import { PageHeader, EmptyState } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { workspaceApi } from "@/services/api";
import { Workspace } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { Users, Plus, Mail, Shield } from "lucide-react";

const ROLE_COLORS: Record<string, "default" | "success" | "warning" | "secondary"> = {
  OWNER: "default",
  ADMIN: "success",
  EDITOR: "warning",
  VIEWER: "secondary",
};

export default function TeamPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [wsDialogOpen, setWsDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("EDITOR");
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  async function load() {
    setLoading(true);
    const res = await workspaceApi.list();
    setWorkspaces(res.workspaces);
    if (res.workspaces.length > 0) {
      setActiveWorkspace(res.workspaces[0]);
      const membersRes = await workspaceApi.members(res.workspaces[0].id);
      setMembers(membersRes.members);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSelectWorkspace(ws: Workspace) {
    setActiveWorkspace(ws);
    const membersRes = await workspaceApi.members(ws.id);
    setMembers(membersRes.members);
  }

  async function handleCreateWorkspace() {
    if (!newWsName.trim()) return;
    setSaving(true);
    try {
      await workspaceApi.create(newWsName.trim());
      toast({ variant: "success", title: "Workspace created" });
      setWsDialogOpen(false);
      setNewWsName("");
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleInvite() {
    if (!activeWorkspace || !inviteEmail.trim()) return;
    setSaving(true);
    try {
      await workspaceApi.invite(activeWorkspace.id, inviteEmail.trim(), inviteRole);
      toast({ variant: "success", title: "Member invited" });
      setInviteDialogOpen(false);
      setInviteEmail("");
      handleSelectWorkspace(activeWorkspace);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't invite member", description: err?.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(memberId: string, role: string) {
    if (!activeWorkspace) return;
    try {
      await workspaceApi.updateRole(activeWorkspace.id, memberId, role);
      toast({ variant: "success", title: "Role updated" });
      handleSelectWorkspace(activeWorkspace);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't update role", description: err?.message });
    }
  }

  async function handleRemove(memberId: string) {
    if (!activeWorkspace || !confirm("Remove this member?")) return;
    try {
      await workspaceApi.removeMember(activeWorkspace.id, memberId);
      toast({ variant: "success", title: "Member removed" });
      handleSelectWorkspace(activeWorkspace);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Couldn't remove member", description: err?.message });
    }
  }

  const canManage = activeWorkspace && (activeWorkspace.role === "OWNER" || activeWorkspace.role === "ADMIN");

  if (loading) return <div className="skeleton h-96 rounded-xl" />;

  if (workspaces.length === 0) {
    return (
      <div>
        <PageHeader title="Team" subtitle="Create a workspace to collaborate with your team." />
        <EmptyState icon={Users} title="No workspaces yet" description="Create a workspace to invite team members and manage roles and permissions." actionLabel="Create Workspace" onAction={() => setWsDialogOpen(true)} />
        <WorkspaceDialog open={wsDialogOpen} onOpenChange={setWsDialogOpen} name={newWsName} setName={setNewWsName} onCreate={handleCreateWorkspace} saving={saving} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Team"
        subtitle="Manage workspace members and role-based permissions."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setWsDialogOpen(true)}><Plus className="h-4 w-4" /> New Workspace</Button>
            {canManage && <Button onClick={() => setInviteDialogOpen(true)}><Mail className="h-4 w-4" /> Invite Member</Button>}
          </div>
        }
      />

      <div className="flex gap-2 mb-6 flex-wrap">
        {workspaces.map((ws) => (
          <button
            key={ws.id}
            onClick={() => handleSelectWorkspace(ws)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${activeWorkspace?.id === ws.id ? "border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300" : "border-border hover:bg-secondary"}`}
          >
            {ws.name} <Badge variant="outline" className="ml-1.5 text-[10px]">{ws.plan}</Badge>
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {members.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-4">
                <Avatar>
                  <AvatarFallback>{m.user.name.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{m.user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
                </div>
                {canManage && m.role !== "OWNER" ? (
                  <Select value={m.role} onValueChange={(v) => handleRoleChange(m.id, v)}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="EDITOR">Editor</SelectItem>
                      <SelectItem value="VIEWER">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={ROLE_COLORS[m.role]}><Shield className="h-3 w-3 mr-1" />{m.role}</Badge>
                )}
                {canManage && m.role !== "OWNER" && (
                  <Button variant="ghost" size="sm" onClick={() => handleRemove(m.id)} className="text-destructive">
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <WorkspaceDialog open={wsDialogOpen} onOpenChange={setWsDialogOpen} name={newWsName} setName={setNewWsName} onCreate={handleCreateWorkspace} saving={saving} />

      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Invite team member</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="teammate@company.com" />
              <p className="text-xs text-muted-foreground">They must already have a QRForge account.</p>
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin — manage users and QR codes</SelectItem>
                  <SelectItem value="EDITOR">Editor — create/edit QR codes</SelectItem>
                  <SelectItem value="VIEWER">Viewer — view QR codes and analytics</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite} loading={saving}>Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WorkspaceDialog({ open, onOpenChange, name, setName, onCreate, saving }: any) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>New workspace</DialogTitle></DialogHeader>
        <Input placeholder="My Company" value={name} onChange={(e: any) => setName(e.target.value)} autoFocus />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onCreate} loading={saving}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
