import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { LoginForm } from "@/components/AuthForms";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Acesso administrativo" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getSessionUser();
  if (user?.role === "ADMIN") redirect("/admin");
  if (user?.role === "OWNER") redirect("/painel");

  return (
    <>
      <SiteHeader />
      <main className="auth-main">
        <div className="container admin-auth-wrap">
          <section className="auth-card admin-auth-card">
            <span className="lock-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <span className="kicker">Área restrita</span>
            <h1 className="auth-title">Acesso administrativo</h1>
            <p className="auth-sub">Esta entrada é só do administrador da plataforma. Proprietários devem usar a página de entrada comum.</p>
            <LoginForm admin />
          </section>
        </div>
      </main>
    </>
  );
}
