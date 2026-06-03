import { requireAdmin, getProfile } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EventForm } from "@/components/events/event-form";

export default async function NewEventPage() {
  await requireAdmin();
  const profile = await getProfile();

  return (
    <div>
      <DashboardHeader title="Add event" role={profile!.role} />
      <div className="p-4 md:p-8">
        <EventForm />
      </div>
    </div>
  );
}
