import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { getEvents } from "@/lib/actions/events";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EventsFilter } from "@/components/events/events-filter";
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
import type { EventFilter } from "@/lib/types/database";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

interface PageProps {
  searchParams: Promise<{ filter?: string }>;
}

export default async function EventsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const profile = await getProfile();
  const admin = await isAdmin();
  const filter = (params.filter ?? "upcoming") as EventFilter;
  const events = await getEvents(filter);

  return (
    <div>
      <DashboardHeader title="Events" description="Services, meetings, and activities" role={profile!.role}>
        {admin && (
          <Button asChild size="sm">
            <Link href="/events/new"><Plus className="mr-2 h-4 w-4" />Add event</Link>
          </Button>
        )}
      </DashboardHeader>
      <div className="space-y-6 p-4 md:p-8">
        <Suspense fallback={null}>
          <EventsFilter />
        </Suspense>
        {events.length === 0 ? (
          <EmptyState
            title="No events found"
            description="Schedule your next church event to get started."
            actionLabel={admin ? "Add event" : undefined}
            actionHref={admin ? "/events/new" : undefined}
          />
        ) : (
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <Link href={`/events/${event.id}`} className="font-medium hover:underline">
                        {event.title}
                      </Link>
                    </TableCell>
                    <TableCell>{formatDate(event.event_date)}</TableCell>
                    <TableCell>{event.location ?? "—"}</TableCell>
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
