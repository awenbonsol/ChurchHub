import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { getMembers } from "@/lib/actions/members";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MembersSearch } from "@/components/members/members-search";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { MemberStatus } from "@/lib/types/database";

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string }>;
}

export default async function MembersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const profile = await getProfile();
  const admin = await isAdmin();
  const status = (params.status ?? "active") as MemberStatus | "all";
  const members = await getMembers(params.search, status);

  return (
    <div>
      <DashboardHeader title="Members" description="Manage church member records" role={profile!.role}>
        {admin && (
          <Button asChild size="sm">
            <Link href="/members/new"><Plus className="mr-2 h-4 w-4" />Add member</Link>
          </Button>
        )}
      </DashboardHeader>
      <div className="space-y-6 p-4 md:p-8">
        <Suspense fallback={null}>
          <MembersSearch />
        </Suspense>
        {members.length === 0 ? (
          <EmptyState
            title="No members found"
            description="Get started by adding your first church member."
            actionLabel={admin ? "Add member" : undefined}
            actionHref={admin ? "/members/new" : undefined}
          />
        ) : (
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Link href={`/members/${member.id}`} className="font-medium hover:underline">
                        {member.first_name} {member.last_name}
                      </Link>
                      {member.assigned_role === "admin" && (
                        <Badge variant="default" className="ml-2">Admin</Badge>
                      )}
                    </TableCell>
                    <TableCell>{member.email ?? "—"}</TableCell>
                    <TableCell>{member.phone ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={member.status === "active" ? "success" : "secondary"}>
                        {member.status}
                      </Badge>
                    </TableCell>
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
