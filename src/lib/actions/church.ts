"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { ChurchSettings } from "@/lib/types/database";

const churchSchema = z.object({
  name: z.string().min(1, "Church name is required"),
  description: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().optional(),
  pastor_name: z.string().optional(),
  service_times: z.string().optional(),
});

export async function getChurchSettings(): Promise<ChurchSettings | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("church_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (data as ChurchSettings) ?? null;
}

export async function getChurchName(): Promise<string> {
  const settings = await getChurchSettings();
  return settings?.name?.trim() || "ChurchHub";
}

export async function updateChurchSettings(formData: FormData) {
  await requireAdmin();
  const parsed = churchSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    address: formData.get("address") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || undefined,
    website: formData.get("website") || undefined,
    pastor_name: formData.get("pastor_name") || undefined,
    service_times: formData.get("service_times") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("church_settings")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      address: parsed.data.address || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      website: parsed.data.website || null,
      pastor_name: parsed.data.pastor_name || null,
      service_times: parsed.data.service_times || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) return { error: { _form: [error.message] } };

  revalidatePath("/", "layout");
  revalidatePath("/church");
  return { success: true };
}
