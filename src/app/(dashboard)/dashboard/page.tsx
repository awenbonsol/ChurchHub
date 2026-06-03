import Link from "next/link";
import { Users, UsersRound, Calendar, Plus } from "lucide-react";
import { getDashboardStats } from "@/lib/actions/events";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function DashboardPage() {
  const profile = await getProfile();
  const admin = await isAdmin();
  const stats = await getDashboardStats();

  return (
    <div>
      <DashboardHeader
        title="Dashboard"
        description="Overview of your church activities"
        role={profile!.role}
      />
      <div className="space-y-8 p-4 md:p-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeMembers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Groups</CardTitle>
              <UsersRound className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalGroups}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.upcomingEvents}</div>
            </CardContent>
          </Card>
        </div>

        {admin && (
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/members/new"><Plus className="mr-2 h-4 w-4" />Add member</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/groups/new"><Plus className="mr-2 h-4 w-4" />Add group</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/events/new"><Plus className="mr-2 h-4 w-4" />Add event</Link>
            </Button>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Upcoming events</CardTitle>
            <CardDescription>Next scheduled church activities</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recentEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming events scheduled.</p>
            ) : (
              <ul className="space-y-3">
                {stats.recentEvents.map((event) => (
                  <li key={event.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                    <div>
                      <Link href={`/events/${event.id}`} className="font-medium hover:underline">
                        {event.title}
                      </Link>
                      <p className="text-sm text-muted-foreground">{formatDate(event.event_date)}</p>
                    </div>
                    {event.location && (
                      <span className="text-sm text-muted-foreground">{event.location}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
