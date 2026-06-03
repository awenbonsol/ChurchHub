"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { createMember, updateMember } from "@/lib/actions/members";
import type { Member } from "@/lib/types/database";

interface MemberFormProps {
  member?: Member;
}

export function MemberForm({ member }: MemberFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isEdit = !!member;

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = isEdit
        ? await updateMember(member.id, formData)
        : await createMember(formData);

      if (result.error) {
        toast.error("Please fix the form errors");
        return;
      }

      toast.success(isEdit ? "Member updated" : "Member created");
      router.push("/members");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="max-w-lg space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="first_name">First name</Label>
          <Input id="first_name" name="first_name" defaultValue={member?.first_name} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="last_name">Last name</Label>
          <Input id="last_name" name="last_name" defaultValue={member?.last_name} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" defaultValue={member?.email ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" defaultValue={member?.phone ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Textarea id="address" name="address" defaultValue={member?.address ?? ""} />
      </div>
      <div className="rounded-md border bg-muted/30 p-4">
        <label className="flex items-start gap-3">
          <Checkbox
            name="is_admin"
            defaultChecked={member?.assigned_role === "admin"}
            className="mt-0.5"
          />
          <span className="text-sm">
            <span className="font-medium">Grant admin access on signup</span>
            <span className="block text-muted-foreground">
              When this person creates an account with the email above, it will automatically be an
              Admin. Requires a matching email.
            </span>
          </span>
        </label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : isEdit ? "Update member" : "Create member"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
