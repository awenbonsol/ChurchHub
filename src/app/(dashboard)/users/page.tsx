import { getProfiles } from "@/lib/actions/users";
import { getProfile, getCurrentUser, requireAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { UserRoleSelect } from "@/components/users/user-role-select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function UsersPage() {
  await requireAdmin();
  const profile = await getProfile();
  const currentUser = await getCurrentUser();
  const users = await getProfiles();

  return (
    <div>
      <DashboardHeader
        title="Users"
        description="Manage who can log in and their access level"
        role={profile!.role}
      />
      <div className="space-y-4 p-4 md:p-8">
        <p className="text-sm text-muted-foreground">
          Anyone who signs up appears here. Set a user to <strong>Admin</strong> for full access,
          or <strong>Member</strong> for read-only access.
        </p>
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Current role</TableHead>
                <TableHead>Access level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isSelf = user.id === currentUser?.id;
                return (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      {user.full_name?.trim() || "—"}
                      {isSelf && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <UserRoleSelect userId={user.id} role={user.role} disabled={isSelf} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
