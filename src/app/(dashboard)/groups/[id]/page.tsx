import { notFound } from "next/navigation";
import Link from "next/link";
import { getGroupWithMembers } from "@/lib/actions/groups";
import { getMembers } from "@/lib/actions/members";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { GroupForm } from "@/components/groups/group-form";
import { GroupMembersForm } from "@/components/groups/group-members-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function GroupDetailPage({ params }: PageProps) {
  const { id } = await params;
  const profile = await getProfile();
  const admin = await isAdmin();

  let data;
  try {
    data = await getGroupWithMembers(id);
  } catch {
    notFound();
  }

  const allMembers = admin ? await getMembers(undefined, "active") : [];
  const selectedIds = data.members.map((m) => m.member_id);

  return (
    <div>
      <DashboardHeader title={data.group.name} role={profile!.role}>
        <Button asChild variant="outline" size="sm">
          <Link href="/groups">Back to groups</Link>
        </Button>
      </DashboardHeader>
      <div className="space-y-8 p-4 md:p-8">
        {admin ? (
          <>
            <Card>
              <CardHeader><CardTitle>Group details</CardTitle></CardHeader>
              <CardContent>
                <GroupForm group={data.group} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Members in this group</CardTitle></CardHeader>
              <CardContent>
                <GroupMembersForm
                  groupId={id}
                  allMembers={allMembers}
                  selectedIds={selectedIds}
                />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <p className="text-muted-foreground">{data.group.description ?? "No description"}</p>
            <Card>
              <CardHeader><CardTitle>Members ({data.members.length})</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {data.members.map((gm) => (
                    <li key={gm.member_id} className="text-sm">
                      {gm.member
                        ? `${gm.member.first_name} ${gm.member.last_name}`
                        : gm.member_id}
                    </li>
                  ))}
                  {data.members.length === 0 && (
                    <p className="text-sm text-muted-foreground">No members assigned.</p>
                  )}
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
