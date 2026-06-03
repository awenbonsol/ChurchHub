"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createGroup, updateGroup } from "@/lib/actions/groups";
import type { Group } from "@/lib/types/database";

export function GroupForm({ group }: { group?: Group }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isEdit = !!group;

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = isEdit ? await updateGroup(group.id, formData) : await createGroup(formData);
      if (result.error) {
        toast.error("Please fix the form errors");
        return;
      }
      toast.success(isEdit ? "Group updated" : "Group created");
      router.push(isEdit ? `/groups/${group.id}` : "/groups");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="max-w-lg space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Group name</Label>
        <Input id="name" name="name" defaultValue={group?.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={group?.description ?? ""} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : isEdit ? "Update group" : "Create group"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
