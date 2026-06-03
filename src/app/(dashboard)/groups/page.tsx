import Link from "next/link";
import { Plus } from "lucide-react";
import { getGroups } from "@/lib/actions/groups";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function GroupsPage() {
  const profile = await getProfile();
  const admin = await isAdmin();
  const groups = await getGroups();

  return (
    <div>
      <DashboardHeader title="Groups" description="Ministries, teams, and small groups" role={profile!.role}>
        {admin && (
          <Button asChild size="sm">
            <Link href="/groups/new"><Plus className="mr-2 h-4 w-4" />Add group</Link>
          </Button>
        )}
      </DashboardHeader>
      <div className="p-4 md:p-8">
        {groups.length === 0 ? (
          <EmptyState
            title="No groups yet"
            description="Create ministries and teams to organize your members."
            actionLabel={admin ? "Add group" : undefined}
            actionHref={admin ? "/groups/new" : undefined}
          />
        ) : (
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Members</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.map((group) => (
                  <TableRow key={group.id}>
                    <TableCell>
                      <Link href={`/groups/${group.id}`} className="font-medium hover:underline">
                        {group.name}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-md truncate text-muted-foreground">
                      {group.description ?? "—"}
                    </TableCell>
                    <TableCell>{group.member_count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
