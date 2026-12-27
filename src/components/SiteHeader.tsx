import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/LogoutButton";
import { getSessionUser } from "@/lib/auth";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="site-header no-print">
      <div className="container header-inner">
        <Logo />
        <nav className="header-nav" aria-label="Navegação principal">
          {user ? (
            <>
              <Link href={user.role === "ADMIN" ? "/admin" : "/painel"} className="btn btn-primary btn-sm">
                {user.role === "ADMIN" ? "Painel admin" : "Meu painel"}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/entrar" className="btn btn-ghost btn-sm">
                Entrar
              </Link>
              <Link href="/cadastro" className="btn btn-primary btn-sm">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
