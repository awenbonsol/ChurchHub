import { requireAdmin, getProfile } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MemberForm } from "@/components/members/member-form";

export default async function NewMemberPage() {
  await requireAdmin();
  const profile = await getProfile();

  return (
    <div>
      <DashboardHeader title="Add member" role={profile!.role} />
      <div className="p-4 md:p-8">
        <MemberForm />
      </div>
    </div>
  );
}
