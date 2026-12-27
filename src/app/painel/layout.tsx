import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/DashboardHeader";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/entrar");
  if (user.role !== "OWNER") redirect("/admin");

  return (
    <div className="app-shell">
      <DashboardHeader user={{ name: user.name, role: "OWNER" }} area="owner" />
      <main className="container dash-main">{children}</main>
    </div>
  );
}
