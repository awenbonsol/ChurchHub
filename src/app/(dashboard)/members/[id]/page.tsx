import { notFound } from "next/navigation";
import { getMember } from "@/lib/actions/members";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MemberForm } from "@/components/members/member-form";
import { ArchiveMemberButton } from "@/components/members/archive-member-button";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MemberDetailPage({ params }: PageProps) {
  const { id } = await params;
  const profile = await getProfile();
  const admin = await isAdmin();

  let member;
  try {
    member = await getMember(id);
  } catch {
    notFound();
  }

  return (
    <div>
      <DashboardHeader
        title={`${member.first_name} ${member.last_name}`}
        role={profile!.role}
      >
        {admin && member.status === "active" && (
          <ArchiveMemberButton
            memberId={member.id}
            memberName={`${member.first_name} ${member.last_name}`}
          />
        )}
      </DashboardHeader>
      <div className="space-y-4 p-4 md:p-8">
        <Badge variant={member.status === "active" ? "success" : "secondary"}>{member.status}</Badge>
        {admin ? (
          <MemberForm member={member} />
        ) : (
          <dl className="grid max-w-lg gap-4 text-sm">
            <div><dt className="font-medium text-muted-foreground">Email</dt><dd>{member.email ?? "—"}</dd></div>
            <div><dt className="font-medium text-muted-foreground">Phone</dt><dd>{member.phone ?? "—"}</dd></div>
            <div><dt className="font-medium text-muted-foreground">Address</dt><dd>{member.address ?? "—"}</dd></div>
          </dl>
        )}
      </div>
    </div>
  );
}
