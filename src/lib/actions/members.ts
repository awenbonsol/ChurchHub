"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { Member, MemberStatus } from "@/lib/types/database";

const memberSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

function parseAssignedRole(formData: FormData): "admin" | "member" {
  return formData.get("is_admin") === "on" ? "admin" : "member";
}

export async function getMembers(search?: string, status?: MemberStatus | "all") {
  const supabase = await createClient();
  let query = supabase.from("members").select("*").order("last_name");

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let members = (data ?? []) as Member[];

  if (search?.trim()) {
    const q = search.toLowerCase();
    members = members.filter(
      (m) =>
        m.first_name.toLowerCase().includes(q) ||
        m.last_name.toLowerCase().includes(q) ||
        (m.email?.toLowerCase().includes(q) ?? false)
    );
  }

  return members;
}

export async function getMember(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("members").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return data as Member;
}

export async function createMember(formData: FormData) {
  await requireAdmin();
  const parsed = memberSchema.safeParse({
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("members").insert({
    ...parsed.data,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    address: parsed.data.address || null,
    assigned_role: parseAssignedRole(formData),
  });

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/members");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateMember(id: string, formData: FormData) {
  await requireAdmin();
  const parsed = memberSchema.safeParse({
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("members")
    .update({
      ...parsed.data,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      assigned_role: parseAssignedRole(formData),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/members");
  revalidatePath(`/members/${id}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function archiveMember(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("members")
    .update({ status: "archived", updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/members");
  revalidatePath("/dashboard");
  return { success: true };
}
