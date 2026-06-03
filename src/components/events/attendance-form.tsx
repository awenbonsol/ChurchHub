"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { markAttendance } from "@/lib/actions/attendance";
import type { Member } from "@/lib/types/database";

interface AttendanceFormProps {
  eventId: string;
  allMembers: Member[];
  attendedIds: string[];
}

export function AttendanceForm({ eventId, allMembers, attendedIds }: AttendanceFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set(attendedIds));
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
      const result = await markAttendance(eventId, Array.from(selected));
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Attendance saved");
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
            </span>
          </label>
        ))}
      </div>
      <Button onClick={handleSave} disabled={pending}>
        {pending ? "Saving..." : "Save attendance"}
      </Button>
    </div>
  );
}
