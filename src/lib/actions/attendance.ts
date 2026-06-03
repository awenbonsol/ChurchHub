"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { EventAttendance } from "@/lib/types/database";

export async function getEventAttendance(eventId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_attendance")
    .select("*, member:members(*)")
    .eq("event_id", eventId);

  if (error) throw new Error(error.message);
  return (data ?? []) as EventAttendance[];
}

export async function markAttendance(eventId: string, memberIds: string[]) {
  await requireAdmin();
  const supabase = await createClient();

  await supabase.from("event_attendance").delete().eq("event_id", eventId);

  if (memberIds.length > 0) {
    const { error } = await supabase.from("event_attendance").insert(
      memberIds.map((member_id) => ({ event_id: eventId, member_id }))
    );
    if (error) return { error: error.message };
  }

  revalidatePath(`/events/${eventId}`);
  return { success: true };
}
