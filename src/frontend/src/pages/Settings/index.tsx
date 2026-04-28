import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { notify } from "@/components/ui/Toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LogOut, Mail, Shield, UserMinus, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useCurrentUserProfile } from "../../api/users";
import { useAuth } from "../../hooks/useAuth";
import { useRole } from "../../hooks/useRole";
import { formatTimestamp, getRoleLabel } from "../../types";
import type { UserProfile, UserRole } from "../../types";

// Mock team members — replace with actor.getTeamMembers() when backend is ready
const MOCK_TEAM_MEMBERS: UserProfile[] = [
  {
    id: { toString: () => "principal-1" } as never,
    name: "Alex Thompson",
    email: "alex@nexuscrm.io",
    role: { admin: null },
    joinDate: BigInt(Date.now() - 180 * 86400000) * 1_000_000n,
  },
  {
    id: { toString: () => "principal-2" } as never,
    name: "Sarah Chen",
    email: "sarah@nexuscrm.io",
    role: { user: null },
    joinDate: BigInt(Date.now() - 90 * 86400000) * 1_000_000n,
  },
  {
    id: { toString: () => "principal-3" } as never,
    name: "Marcus Rivera",
    email: "marcus@nexuscrm.io",
    role: { user: null },
    joinDate: BigInt(Date.now() - 45 * 86400000) * 1_000_000n,
  },
  {
    id: { toString: () => "principal-4" } as never,
    name: "Priya Patel",
    email: "priya@nexuscrm.io",
    role: { user: null },
    joinDate: BigInt(Date.now() - 15 * 86400000) * 1_000_000n,
  },
];

function getRoleVariant(role: UserRole): "default" | "secondary" {
  return "admin" in role ? "default" : "secondary";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ── Profile Section ──────────────────────────────────────────────────────────
function ProfileSection() {
  const { data: profile, isLoading } = useCurrentUserProfile();
  const { principalId } = useAuth();

  if (isLoading) {
    return (
      <Card className="shadow-subtle" data-ocid="settings.profile.card">
        <CardHeader>
          <CardTitle className="text-base">Profile Information</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-16 h-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-52" />
            </div>
          </div>
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-subtle" data-ocid="settings.profile.card">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Mail className="w-4 h-4 text-primary" />
          Profile Information
        </CardTitle>
        <CardDescription>Your account details on Nexus CRM</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Avatar + name/principal */}
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16 border-2 border-border">
            <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
              {getInitials(profile?.name ?? "U")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-semibold text-foreground text-lg leading-tight">
              {profile?.name ?? "User"}
            </p>
            <p className="text-xs text-muted-foreground font-mono truncate max-w-xs mt-0.5">
              {principalId ?? "—"}
            </p>
            <Badge
              variant={getRoleVariant(profile?.role ?? { user: null })}
              className="mt-1.5 text-xs"
            >
              {getRoleLabel(profile?.role ?? { user: null })}
            </Badge>
          </div>
        </div>

        <Separator />

        {/* Read-only fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Display Name
            </Label>
            <p className="text-sm font-medium text-foreground bg-muted rounded-md px-3 py-2">
              {profile?.name ?? "—"}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Email Address
            </Label>
            <p className="text-sm font-medium text-foreground bg-muted rounded-md px-3 py-2 truncate">
              {profile?.email ?? "—"}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Role
            </Label>
            <p className="text-sm font-medium text-foreground bg-muted rounded-md px-3 py-2">
              {getRoleLabel(profile?.role ?? { user: null })}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Member Since
            </Label>
            <p className="text-sm font-medium text-foreground bg-muted rounded-md px-3 py-2">
              {profile ? formatTimestamp(profile.joinDate) : "—"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Invite Form ───────────────────────────────────────────────────────────────
function InviteMemberForm() {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "user">("user");
  const [isInviting, setIsInviting] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setIsInviting(true);
    // TODO: replace with actor.inviteTeamMember({ email: inviteEmail, role: inviteRole })
    await new Promise((r) => setTimeout(r, 800));
    notify.success("Invitation sent", `An invite was sent to ${inviteEmail}.`);
    setInviteEmail("");
    setInviteRole("user");
    setIsInviting(false);
  };

  return (
    <Card className="shadow-subtle" data-ocid="settings.invite.card">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-primary" />
          Invite Team Member
        </CardTitle>
        <CardDescription>
          Send an invitation to add a new member to your workspace
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleInvite}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 space-y-1.5">
            <Label
              htmlFor="invite-email"
              className="text-xs text-muted-foreground"
            >
              Email address
            </Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="colleague@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
              data-ocid="settings.invite.input"
            />
          </div>
          <div className="w-full sm:w-36 space-y-1.5">
            <Label
              htmlFor="invite-role"
              className="text-xs text-muted-foreground"
            >
              Role
            </Label>
            <Select
              value={inviteRole}
              onValueChange={(v) => setInviteRole(v as "admin" | "user")}
            >
              <SelectTrigger
                id="invite-role"
                data-ocid="settings.invite.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground invisible">
              &nbsp;
            </Label>
            <Button
              type="submit"
              disabled={isInviting || !inviteEmail.trim()}
              data-ocid="settings.invite.submit_button"
              className="w-full sm:w-auto"
            >
              {isInviting ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin mr-2" />
                  Sending…
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Send Invite
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// ── Team Members Table ─────────────────────────────────────────────────────
function TeamMembersSection() {
  const [members, setMembers] = useState<UserProfile[]>(MOCK_TEAM_MEMBERS);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const memberToRemove = members.find((m) => m.id.toString() === removingId);

  const handleRemoveClick = (id: string) => {
    setRemovingId(id);
    setConfirmOpen(true);
  };

  const handleConfirmRemove = async () => {
    if (!removingId) return;
    setIsRemoving(true);
    // TODO: replace with actor.removeTeamMember(removingId)
    await new Promise((r) => setTimeout(r, 700));
    setMembers((prev) => prev.filter((m) => m.id.toString() !== removingId));
    notify.success(
      "Member removed",
      `${memberToRemove?.name} has been removed.`,
    );
    setIsRemoving(false);
    setConfirmOpen(false);
    setRemovingId(null);
  };

  return (
    <>
      <Card className="shadow-subtle" data-ocid="settings.team.card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Team Members
            <Badge variant="secondary" className="ml-auto text-xs font-normal">
              {members.length} members
            </Badge>
          </CardTitle>
          <CardDescription>
            Manage who has access to your Nexus CRM workspace
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table data-ocid="settings.team.table">
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="pl-6">Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member, idx) => (
                  <TableRow
                    key={member.id.toString()}
                    className="hover:bg-muted/30 transition-colors"
                    data-ocid={`settings.team.item.${idx + 1}`}
                  >
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground text-sm">
                          {member.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {member.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getRoleVariant(member.role)}
                        className="text-xs"
                      >
                        {"admin" in member.role && (
                          <Shield className="w-2.5 h-2.5 mr-1" />
                        )}
                        {getRoleLabel(member.role)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatTimestamp(member.joinDate)}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {"admin" in member.role ? (
                        <span className="text-xs text-muted-foreground italic">
                          Owner
                        </span>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleRemoveClick(member.id.toString())
                          }
                          data-ocid={`settings.team.delete_button.${idx + 1}`}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2"
                        >
                          <UserMinus className="w-3.5 h-3.5 mr-1" />
                          Remove
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Remove team member?"
        description={`${memberToRemove?.name ?? "This member"} will lose access to Nexus CRM immediately. This action cannot be undone.`}
        confirmLabel="Remove"
        cancelLabel="Keep member"
        variant="destructive"
        onConfirm={handleConfirmRemove}
        isLoading={isRemoving}
      />
    </>
  );
}

// ── Account / Logout Section ──────────────────────────────────────────────
function AccountSection() {
  const { logout } = useAuth();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <>
      <Card
        className="shadow-subtle border-destructive/20"
        data-ocid="settings.account.card"
      >
        <CardHeader>
          <CardTitle className="text-base">Sign Out</CardTitle>
          <CardDescription>
            End your current session and return to the landing page
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => setConfirmLogout(true)}
            data-ocid="settings.logout.button"
            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:border-destructive gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="Sign out of Nexus CRM?"
        description="You will be returned to the landing page and will need to authenticate again to access your data."
        confirmLabel="Sign Out"
        cancelLabel="Stay"
        variant="destructive"
        onConfirm={handleLogout}
      />
    </>
  );
}

// ── Main Settings Page ────────────────────────────────────────────────────
export default function Settings() {
  const { isAdmin } = useRole();
  const { data: profile, isLoading } = useCurrentUserProfile();

  return (
    <div className="space-y-6 max-w-4xl" data-ocid="settings.page">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Manage your account{isAdmin ? " and team" : ""}
        </p>
      </div>

      {/* User profile */}
      <ProfileSection />

      {/* Admin-only sections */}
      {isAdmin && (
        <div className="space-y-6" data-ocid="settings.admin.section">
          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium flex items-center gap-1.5">
              <Shield className="w-3 h-3" />
              Admin Controls
            </span>
            <Separator className="flex-1" />
          </div>
          <InviteMemberForm />
          <TeamMembersSection />
        </div>
      )}

      {/* Non-admin: show a soft note about team */}
      {!isAdmin && !isLoading && profile && (
        <Card
          className="shadow-subtle bg-muted/30 border-dashed"
          data-ocid="settings.team.empty_state"
        >
          <CardContent className="py-8 flex flex-col items-center gap-3 text-center">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Team management is restricted
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Contact your workspace admin to invite or remove members.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Logout (always visible) */}
      <AccountSection />
    </div>
  );
}
