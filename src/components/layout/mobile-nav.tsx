"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Church } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard", label: "Dashboard", adminOnly: false },
  { href: "/members", label: "Members", adminOnly: false },
  { href: "/groups", label: "Groups", adminOnly: false },
  { href: "/events", label: "Events", adminOnly: false },
  { href: "/church", label: "Church Details", adminOnly: false },
  { href: "/users", label: "Users", adminOnly: true },
];

export function MobileNav({ churchName, isAdmin }: { churchName: string; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const items = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="border-b bg-card md:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Church className="h-5 w-5 shrink-0 text-primary" />
          <span className="truncate font-semibold">{churchName}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setOpen(!open)}>
          <Menu className="h-5 w-5" />
        </Button>
      </div>
      {open && (
        <nav className="border-t px-2 pb-3">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block rounded-md px-3 py-2 text-sm font-medium",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
