import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/DashboardHeader";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "ADMIN") redirect("/painel");

  return (
    <div className="app-shell app-shell-admin">
      <DashboardHeader user={{ name: user.name, role: "ADMIN" }} area="admin" />
      <main className="container dash-main">{children}</main>
    </div>
  );
}
