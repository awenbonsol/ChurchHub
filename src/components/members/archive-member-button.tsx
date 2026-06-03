"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { archiveMember } from "@/lib/actions/members";

export function ArchiveMemberButton({ memberId, memberName }: { memberId: string; memberName: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleArchive() {
    startTransition(async () => {
      const result = await archiveMember(memberId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Member archived");
      router.push("/members");
      router.refresh();
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">Archive</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archive member</DialogTitle>
          <DialogDescription>
            Archive {memberName}? They will be hidden from active lists but not deleted.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="destructive" onClick={handleArchive} disabled={pending}>
            {pending ? "Archiving..." : "Confirm archive"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
