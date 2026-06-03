import { notFound } from "next/navigation";
import Link from "next/link";
import { getEvent } from "@/lib/actions/events";
import { getEventAttendance } from "@/lib/actions/attendance";
import { getMembers } from "@/lib/actions/members";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EventForm } from "@/components/events/event-form";
import { AttendanceForm } from "@/components/events/attendance-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" });
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EventDetailPage({ params }: PageProps) {
  const { id } = await params;
  const profile = await getProfile();
  const admin = await isAdmin();

  let event;
  try {
    event = await getEvent(id);
  } catch {
    notFound();
  }

  const attendance = await getEventAttendance(id);
  const attendedIds = attendance.map((a) => a.member_id);
  const allMembers = admin ? await getMembers(undefined, "active") : [];

  return (
    <div>
      <DashboardHeader title={event.title} role={profile!.role}>
        <Button asChild variant="outline" size="sm">
          <Link href="/events">Back to events</Link>
        </Button>
      </DashboardHeader>
      <div className="space-y-8 p-4 md:p-8">
        <p className="text-sm text-muted-foreground">
          {formatDate(event.event_date)}
          {event.location && ` · ${event.location}`}
        </p>

        {admin ? (
          <>
            <Card>
              <CardHeader><CardTitle>Event details</CardTitle></CardHeader>
              <CardContent>
                <EventForm event={event} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Attendance</CardTitle></CardHeader>
              <CardContent>
                <AttendanceForm
                  eventId={id}
                  allMembers={allMembers}
                  attendedIds={attendedIds}
                />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            {event.description && (
              <p className="text-sm">{event.description}</p>
            )}
            <Card>
              <CardHeader><CardTitle>Attendance ({attendance.length})</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {attendance.map((a) => (
                    <li key={a.member_id} className="text-sm">
                      {a.member
                        ? `${a.member.first_name} ${a.member.last_name}`
                        : a.member_id}
                    </li>
                  ))}
                  {attendance.length === 0 && (
                    <p className="text-sm text-muted-foreground">No attendance recorded yet.</p>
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
