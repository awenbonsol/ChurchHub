"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { Group, GroupMember } from "@/lib/types/database";

const groupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

export async function getGroups() {
  const supabase = await createClient();
  const { data: groups, error } = await supabase
    .from("groups")
    .select("*")
    .order("name");

  if (error) throw new Error(error.message);

  const { data: counts } = await supabase.from("group_members").select("group_id");

  const countMap = (counts ?? []).reduce<Record<string, number>>((acc, row) => {
    acc[row.group_id] = (acc[row.group_id] ?? 0) + 1;
    return acc;
  }, {});

  return (groups as Group[]).map((g) => ({
    ...g,
    member_count: countMap[g.id] ?? 0,
  }));
}

export async function getGroup(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return data as Group;
}

export async function getGroupWithMembers(id: string) {
  const supabase = await createClient();
  const group = await getGroup(id);

  const { data, error } = await supabase
    .from("group_members")
    .select("*, member:members(*)")
    .eq("group_id", id);

  if (error) throw new Error(error.message);

  return {
    group,
    members: (data ?? []) as GroupMember[],
  };
}

export async function createGroup(formData: FormData) {
  await requireAdmin();
  const parsed = groupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("groups").insert({
    name: parsed.data.name,
    description: parsed.data.description || null,
  });

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/groups");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateGroup(id: string, formData: FormData) {
  await requireAdmin();
  const parsed = groupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("groups")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/groups");
  revalidatePath(`/groups/${id}`);
  return { success: true };
}

export async function deleteGroup(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("groups").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/groups");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function setGroupMembers(groupId: string, memberIds: string[]) {
  await requireAdmin();
  const supabase = await createClient();

  await supabase.from("group_members").delete().eq("group_id", groupId);

  if (memberIds.length > 0) {
    const { error } = await supabase.from("group_members").insert(
      memberIds.map((member_id) => ({ group_id: groupId, member_id }))
    );
    if (error) return { error: error.message };
  }

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/groups");
  return { success: true };
}
