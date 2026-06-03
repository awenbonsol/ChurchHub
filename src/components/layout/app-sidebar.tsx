"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, UsersRound, Calendar, Church, Building2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/members", label: "Members", icon: Users, adminOnly: false },
  { href: "/groups", label: "Groups", icon: UsersRound, adminOnly: false },
  { href: "/events", label: "Events", icon: Calendar, adminOnly: false },
  { href: "/church", label: "Church Details", icon: Building2, adminOnly: false },
  { href: "/users", label: "Users", icon: ShieldCheck, adminOnly: true },
];

export function AppSidebar({ churchName, isAdmin }: { churchName: string; isAdmin: boolean }) {
  const pathname = usePathname();
  const items = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside className="hidden w-64 flex-col border-r bg-card md:flex">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Church className="h-6 w-6 shrink-0 text-primary" />
        <span className="truncate text-lg font-semibold">{churchName}</span>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
