"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin, getCurrentUser } from "@/lib/auth";
import type { Profile, UserRole } from "@/lib/types/database";

export async function getProfiles(): Promise<Profile[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Profile[];
}

const roleSchema = z.enum(["admin", "member"]);

export async function updateUserRole(userId: string, role: UserRole) {
  await requireAdmin();

  const parsedRole = roleSchema.safeParse(role);
  if (!parsedRole.success) {
    return { error: "Invalid role" };
  }

  const currentUser = await getCurrentUser();
  if (currentUser?.id === userId && role !== "admin") {
    return { error: "You cannot remove your own admin access" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role: parsedRole.data })
    .eq("id", userId);

  if (error) return { error: error.message };

  revalidatePath("/users");
  revalidatePath("/", "layout");
  return { success: true };
}
