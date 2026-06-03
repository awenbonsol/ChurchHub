"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createEvent, updateEvent } from "@/lib/actions/events";
import type { Event } from "@/lib/types/database";

function toLocalDatetime(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventForm({ event }: { event?: Event }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isEdit = !!event;

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = isEdit ? await updateEvent(event.id, formData) : await createEvent(formData);
      if (result.error) {
        toast.error("Please fix the form errors");
        return;
      }
      toast.success(isEdit ? "Event updated" : "Event created");
      router.push(isEdit ? `/events/${event.id}` : "/events");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="max-w-lg space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={event?.title} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={event?.description ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="event_date">Date & time</Label>
        <Input
          id="event_date"
          name="event_date"
          type="datetime-local"
          defaultValue={event ? toLocalDatetime(event.event_date) : ""}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input id="location" name="location" defaultValue={event?.location ?? ""} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : isEdit ? "Update event" : "Create event"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
