import { requireAdmin, getProfile } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { GroupForm } from "@/components/groups/group-form";

export default async function NewGroupPage() {
  await requireAdmin();
  const profile = await getProfile();

  return (
    <div>
      <DashboardHeader title="Add group" role={profile!.role} />
      <div className="p-4 md:p-8">
        <GroupForm />
      </div>
    </div>
  );
}
