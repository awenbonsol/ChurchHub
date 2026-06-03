import { requireAuth, isAdmin } from "@/lib/auth";
import { getChurchName } from "@/lib/actions/church";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  const [churchName, admin] = await Promise.all([getChurchName(), isAdmin()]);

  return (
    <div className="flex min-h-full flex-1">
      <AppSidebar churchName={churchName} isAdmin={admin} />
      <div className="flex flex-1 flex-col">
        <MobileNav churchName={churchName} isAdmin={admin} />
        <main className="flex-1 overflow-auto bg-muted/20">{children}</main>
      </div>
    </div>
  );
}
