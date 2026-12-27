import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { LoginForm } from "@/components/AuthForms";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Entrar no painel do proprietário" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/painel");

  return (
    <>
      <SiteHeader />
      <main className="auth-main">
        <div className="container auth-layout">
          <section className="auth-card">
            <span className="kicker">Área do proprietário</span>
            <h1 className="auth-title">Que bom te ver de novo.</h1>
            <p className="auth-sub">Entre para ver as novas sugestões e imprimir seus QR codes.</p>
            <LoginForm />
          </section>

          <aside className="auth-aside" aria-label="Resumo da área do proprietário">
            <h2>Sua voz na parede, sua opinião no painel.</h2>
            <ul className="aside-checks">
              <li>Veja todas as sugestões recebidas por cada estabelecimento.</li>
              <li>Saiba quantas ainda não foram lidas e marque as que já leu.</li>
              <li>Imprima o cartaz do QR code de novo quando precisar.</li>
              <li>Pause um QR code sem perder as sugestões que já chegaram.</li>
            </ul>
            <p className="aside-note">
              É administrador da plataforma? <a href="/admin/login">Entre pelo acesso administrativo</a>.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}
