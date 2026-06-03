"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateChurchSettings } from "@/lib/actions/church";
import type { ChurchSettings } from "@/lib/types/database";

export function ChurchForm({ settings }: { settings: ChurchSettings }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await updateChurchSettings(formData);
      if (result.error) {
        toast.error("Please fix the form errors");
        return;
      }
      toast.success("Church details updated");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="max-w-2xl space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Church name</Label>
        <Input id="name" name="name" defaultValue={settings.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={settings.description ?? ""} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pastor_name">Lead pastor</Label>
          <Input id="pastor_name" name="pastor_name" defaultValue={settings.pastor_name ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="service_times">Service times</Label>
          <Input
            id="service_times"
            name="service_times"
            placeholder="e.g. Sundays 9am & 11am"
            defaultValue={settings.service_times ?? ""}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Textarea id="address" name="address" defaultValue={settings.address ?? ""} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={settings.phone ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={settings.email ?? ""} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="website">Website</Label>
        <Input
          id="website"
          name="website"
          placeholder="https://yourchurch.org"
          defaultValue={settings.website ?? ""}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save church details"}
      </Button>
    </form>
  );
}
