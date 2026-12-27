import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { RegisterForm } from "@/components/AuthForms";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Criar conta de proprietário" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/painel");

  return (
    <>
      <SiteHeader />
      <main className="auth-main">
        <div className="container auth-layout">
          <section className="auth-card">
            <span className="kicker">Para proprietários</span>
            <h1 className="auth-title">Crie sua conta e receba sugestões anônimas.</h1>
            <p className="auth-sub">Seu primeiro estabelecimento e o QR code ficam prontos assim que você terminar.</p>
            <RegisterForm />
          </section>

          <aside className="auth-aside" aria-label="O que acontece depois do cadastro">
            <h2>Depois do cadastro é só isso:</h2>
            <ol className="aside-steps">
              <li>
                <span className="step-num">1</span>
                <div>
                  <strong>Seu QR code já está pronto</strong>
                  <p>Cada estabelecimento recebe um código único, ligado só à sua conta.</p>
                </div>
              </li>
              <li>
                <span className="step-num">2</span>
                <div>
                  <strong>Imprima o cartaz em A4</strong>
                  <p>Coloque no balcão, na mesa ou na porta. Também dá para compartilhar o link.</p>
                </div>
              </li>
              <li>
                <span className="step-num">3</span>
                <div>
                  <strong>As sugestões chegam aqui</strong>
                  <p>Sem nome, sem e-mail, sem cadastro de quem escreveu. Só a mensagem e a nota, se a pessoa quiser dar.</p>
                </div>
              </li>
            </ol>
            <p className="aside-note">
              O painel administrativo da plataforma é separado e não é criado por este cadastro.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}
