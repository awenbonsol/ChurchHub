"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { setGroupMembers } from "@/lib/actions/groups";
import type { Member } from "@/lib/types/database";

interface GroupMembersFormProps {
  groupId: string;
  allMembers: Member[];
  selectedIds: string[];
}

export function GroupMembersForm({ groupId, allMembers, selectedIds }: GroupMembersFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set(selectedIds));
  const [search, setSearch] = useState("");

  const filtered = allMembers.filter((m) => {
    const q = search.toLowerCase();
    return (
      m.status === "active" &&
      (`${m.first_name} ${m.last_name}`.toLowerCase().includes(q) ||
        (m.email?.toLowerCase().includes(q) ?? false))
    );
  });

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSave() {
    startTransition(async () => {
      const result = await setGroupMembers(groupId, Array.from(selected));
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Group members updated");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <Input placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="max-h-80 space-y-2 overflow-y-auto rounded-md border p-4">
        {filtered.map((member) => (
          <label key={member.id} className="flex items-center gap-3 rounded-md p-2 hover:bg-muted/50">
            <Checkbox checked={selected.has(member.id)} onCheckedChange={() => toggle(member.id)} />
            <span className="text-sm">
              {member.first_name} {member.last_name}
              {member.email && <span className="ml-2 text-muted-foreground">{member.email}</span>}
            </span>
          </label>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground">No active members found.</p>
        )}
      </div>
      <Button onClick={handleSave} disabled={pending}>
        {pending ? "Saving..." : "Save members"}
      </Button>
    </div>
  );
}
