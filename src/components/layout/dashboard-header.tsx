import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/layout/sign-out-button";
import type { UserRole } from "@/lib/types/database";

interface DashboardHeaderProps {
  title: string;
  description?: string;
  role: UserRole;
  children?: React.ReactNode;
}

export function DashboardHeader({ title, description, role, children }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b bg-background px-4 py-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <Badge variant={role === "admin" ? "default" : "secondary"}>
            {role === "admin" ? "Admin" : "Member"}
          </Badge>
        </div>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="flex items-center gap-2">
        {children}
        <SignOutButton />
      </div>
    </div>
  );
}
