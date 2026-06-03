"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateUserRole } from "@/lib/actions/users";
import type { UserRole } from "@/lib/types/database";

interface UserRoleSelectProps {
  userId: string;
  role: UserRole;
  disabled?: boolean;
}

export function UserRoleSelect({ userId, role, disabled }: UserRoleSelectProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleChange(value: string) {
    if (value === role) return;
    startTransition(async () => {
      const result = await updateUserRole(userId, value as UserRole);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Role updated");
      router.refresh();
    });
  }

  return (
    <Select defaultValue={role} onValueChange={handleChange} disabled={disabled || pending}>
      <SelectTrigger className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="admin">Admin</SelectItem>
        <SelectItem value="member">Member</SelectItem>
      </SelectContent>
    </Select>
  );
}
