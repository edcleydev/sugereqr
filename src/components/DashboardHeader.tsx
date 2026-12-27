import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/LogoutButton";
import { firstName } from "@/lib/format";

export function DashboardHeader({
  user,
  area,
}: {
  user: { name: string; role: "ADMIN" | "OWNER" };
  area: "owner" | "admin";
}) {
  const homeHref = area === "admin" ? "/admin" : "/painel";

  return (
    <header className="site-header dash-header no-print">
      <div className="container header-inner">
        <div className="header-left">
          <Logo href={homeHref} />
          <span className="area-tag">{area === "admin" ? "Admin" : "Proprietário"}</span>
        </div>
        <nav className="header-nav" aria-label="Navegação do painel">
          {area === "owner" ? (
            <Link href="/painel" className="nav-link">
              Meus estabelecimentos
            </Link>
          ) : (
            <Link href="/admin" className="nav-link">
              Visão geral
            </Link>
          )}
          <span className="user-chip" title={user.name}>
            {firstName(user.name)}
          </span>
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
