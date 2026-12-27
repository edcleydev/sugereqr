import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CreateEstablishmentForm } from "@/components/CreateEstablishmentForm";
import { getSessionUser } from "@/lib/auth";
import { firstName, pluralize } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Meus estabelecimentos" };
export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/entrar");

  const establishments = await prisma.establishment.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "asc" },
    include: { suggestions: { select: { id: true, readAt: true } } },
  });

  const totalUnread = establishments.reduce(
    (sum, est) => sum + est.suggestions.filter((s) => !s.readAt).length,
    0,
  );

  return (
    <>
      <section className="welcome">
        <div>
          <span className="kicker">Área do proprietário</span>
          <h1 className="page-title">Olá, {firstName(user.name)}.</h1>
          <p className="page-sub">
            {establishments.length === 0
              ? "Adicione seu primeiro estabelecimento para gerar o QR code de sugestões."
              : totalUnread > 0
                ? `Você tem ${totalUnread} ${pluralize(totalUnread, "sugestão nova", "sugestões novas")} ${pluralize(totalUnread, "esperando para ser lida", "esperando para serem lidas")}.`
                : "Tudo em dia por aqui: nenhuma sugestão nova no momento."}
          </p>
        </div>
        <div className="welcome-badge">
          <span className="welcome-badge-num">{totalUnread}</span>
          <span className="welcome-badge-label">{pluralize(totalUnread, "nova", "novas")}</span>
        </div>
      </section>

      <section aria-labelledby="my-establishments">
        <div className="dash-section-head">
          <h2 id="my-establishments" className="section-title-sm">
            Seus estabelecimentos
          </h2>
          <span className="count-pill">
            {establishments.length} {pluralize(establishments.length, "cadastrado", "cadastrados")}
          </span>
        </div>

        <CreateEstablishmentForm />

        {establishments.length === 0 ? (
          <div className="panel empty-state">
            <div className="empty-mark" aria-hidden="true">
              +
            </div>
            <h3>Nenhum estabelecimento por aqui</h3>
            <p>Use o campo acima para adicionar o primeiro. O QR code é gerado na hora.</p>
          </div>
        ) : (
          <div className="est-cards">
            {establishments.map((est) => {
              const total = est.suggestions.length;
              const unread = est.suggestions.filter((s) => !s.readAt).length;
              return (
                <article key={est.id} className="est-card">
                  <div className="est-card-top">
                    <span className={est.active ? "badge badge-on" : "badge badge-off"}>
                      {est.active ? "Aceitando sugestões" : "Pausado"}
                    </span>
                    {unread > 0 ? (
                      <span className="badge badge-new">
                        {unread} {pluralize(unread, "nova", "novas")}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="est-card-name">{est.name}</h3>
                  <p className="est-card-stats">
                    <strong>{total}</strong> {pluralize(total, "sugestão recebida", "sugestões recebidas")}
                  </p>
                  <div className="est-card-foot">
                    <Link href={`/painel/estabelecimentos/${est.id}`} className="btn btn-dark btn-block">
                      Abrir painel e QR
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="tip-band" aria-label="Dica de privacidade">
        <div className="tip-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <strong>O que chega até você é só a mensagem.</strong>
          <p>
            Nome, e-mail, telefone e endereço de internet de quem enviou não são pedidos nem guardados. Assim as pessoas
            se sentem à vontade para dizer a verdade.
          </p>
        </div>
      </section>
    </>
  );
}
