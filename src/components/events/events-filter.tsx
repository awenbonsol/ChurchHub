"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function EventsFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter") ?? "upcoming";

  return (
    <Tabs
      value={filter}
      onValueChange={(v) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("filter", v);
        router.push(`/events?${params.toString()}`);
      }}
    >
      <TabsList>
        <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
        <TabsTrigger value="past">Past</TabsTrigger>
        <TabsTrigger value="all">All</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
