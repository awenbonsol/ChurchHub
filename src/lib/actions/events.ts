"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { Event, EventFilter } from "@/lib/types/database";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  event_date: z.string().min(1, "Date is required"),
  location: z.string().optional(),
});

export async function getEvents(filter: EventFilter = "all") {
  const supabase = await createClient();
  let query = supabase.from("events").select("*").order("event_date", { ascending: filter !== "past" });

  const now = new Date().toISOString();
  if (filter === "upcoming") {
    query = query.gte("event_date", now);
  } else if (filter === "past") {
    query = query.lt("event_date", now);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Event[];
}

export async function getEvent(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return data as Event;
}

export async function createEvent(formData: FormData) {
  await requireAdmin();
  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    event_date: formData.get("event_date"),
    location: formData.get("location") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({
    title: parsed.data.title,
    description: parsed.data.description || null,
    event_date: new Date(parsed.data.event_date).toISOString(),
    location: parsed.data.location || null,
  });

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/events");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateEvent(id: string, formData: FormData) {
  await requireAdmin();
  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    event_date: formData.get("event_date"),
    location: formData.get("location") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("events")
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
      event_date: new Date(parsed.data.event_date).toISOString(),
      location: parsed.data.location || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/events");
  revalidatePath(`/events/${id}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteEvent(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/events");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getDashboardStats() {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [membersRes, groupsRes, eventsRes, upcomingRes] = await Promise.all([
    supabase.from("members").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("groups").select("id", { count: "exact", head: true }),
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase.from("events").select("*").gte("event_date", now).order("event_date").limit(5),
  ]);

  return {
    activeMembers: membersRes.count ?? 0,
    totalGroups: groupsRes.count ?? 0,
    totalEvents: eventsRes.count ?? 0,
    upcomingEvents: upcomingRes.data?.length ?? 0,
    recentEvents: (upcomingRes.data ?? []) as Event[],
  };
}
