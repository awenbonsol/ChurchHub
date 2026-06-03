import { getChurchSettings } from "@/lib/actions/church";
import { getProfile, isAdmin } from "@/lib/auth";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ChurchForm } from "@/components/church/church-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChurchSettings } from "@/lib/types/database";

const emptySettings: ChurchSettings = {
  id: 1,
  name: "ChurchHub",
  description: null,
  address: null,
  phone: null,
  email: null,
  website: null,
  pastor_name: null,
  service_times: null,
  updated_at: new Date().toISOString(),
};

function DetailRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm">{value?.trim() ? value : "—"}</dd>
    </div>
  );
}

export default async function ChurchPage() {
  const profile = await getProfile();
  const admin = await isAdmin();
  const settings = (await getChurchSettings()) ?? emptySettings;

  return (
    <div>
      <DashboardHeader
        title="Church Details"
        description="Information about your church"
        role={profile!.role}
      />
      <div className="p-4 md:p-8">
        {admin ? (
          <Card>
            <CardHeader>
              <CardTitle>Edit church details</CardTitle>
            </CardHeader>
            <CardContent>
              <ChurchForm settings={settings} />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>{settings.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailRow label="Description" value={settings.description} />
                <DetailRow label="Lead pastor" value={settings.pastor_name} />
                <DetailRow label="Service times" value={settings.service_times} />
                <DetailRow label="Address" value={settings.address} />
                <DetailRow label="Phone" value={settings.phone} />
                <DetailRow label="Email" value={settings.email} />
                <DetailRow label="Website" value={settings.website} />
              </dl>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
