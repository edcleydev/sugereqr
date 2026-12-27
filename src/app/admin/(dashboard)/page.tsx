import type { Metadata } from "next";
import Link from "next/link";
import { OwnerActiveToggle } from "@/components/OwnerActiveToggle";
import { formatDateTime, pluralize, ratingLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Painel administrativo" };
export const dynamic = "force-dynamic";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

export default async function AdminDashboardPage() {
  const [owners, recentSuggestions, totalSuggestions] = await Promise.all([
    prisma.user.findMany({
      where: { role: "OWNER" },
      orderBy: { createdAt: "desc" },
      include: {
        establishments: {
          orderBy: { createdAt: "asc" },
          include: {
            _count: { select: { suggestions: true } },
            suggestions: { where: { readAt: null }, select: { id: true } },
          },
        },
      },
    }),
    prisma.suggestion.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        establishment: {
          select: { id: true, name: true, owner: { select: { name: true } } },
        },
      },
    }),
    prisma.suggestion.count(),
  ]);

  const allEstablishments = owners.flatMap((o) => o.establishments);
  const activeEstablishments = owners.reduce(
    (sum, o) => sum + (o.active ? o.establishments.filter((e) => e.active).length : 0),
    0,
  );
  const unreadSuggestions = allEstablishments.reduce((sum, e) => sum + e.suggestions.length, 0);
  const activeOwners = owners.filter((o) => o.active).length;

  return (
    <>
      <section className="welcome">
        <div>
          <span className="kicker">Visão geral da plataforma</span>
          <h1 className="page-title">Painel administrativo</h1>
          <p className="page-sub">Acompanhe proprietários, estabelecimentos e as sugestões que estão chegando.</p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Números da plataforma">
        <article className="stat-card">
          <span className="stat-label">Proprietários</span>
          <strong className="stat-value">{owners.length}</strong>
          <span className="stat-hint">
            {activeOwners} {pluralize(activeOwners, "ativo", "ativos")}
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Estabelecimentos ativos</span>
          <strong className="stat-value">{activeEstablishments}</strong>
          <span className="stat-hint">
            {allEstablishments.length} {pluralize(allEstablishments.length, "cadastrado", "cadastrados")}
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Sugestões recebidas</span>
          <strong className="stat-value">{totalSuggestions}</strong>
          <span className="stat-hint">desde o início</span>
        </article>
        <article className="stat-card stat-card-accent">
          <span className="stat-label">Não lidas</span>
          <strong className="stat-value">{unreadSuggestions}</strong>
          <span className="stat-hint">aguardando os donos</span>
        </article>
      </section>

      <div className="admin-grid">
        <section className="panel admin-owners" aria-labelledby="owners-title">
          <div className="panel-head">
            <h2 id="owners-title">Proprietários cadastrados</h2>
            <span className="count-pill">
              {owners.length} {pluralize(owners.length, "conta", "contas")}
            </span>
          </div>

          {owners.length === 0 ? (
            <div className="empty-state">
              <div className="empty-mark" aria-hidden="true">
                ○
              </div>
              <h3>Nenhum proprietário por enquanto</h3>
              <p>
                Quem se cadastrar na página de criação de conta aparece aqui, com os estabelecimentos e o QR code de cada
                um.
              </p>
            </div>
          ) : (
            <ul className="owner-list">
              {owners.map((owner) => {
                const totalOwnerSuggestions = owner.establishments.reduce((sum, e) => sum + e._count.suggestions, 0);
                return (
                  <li key={owner.id} className="owner-card">
                    <div className="owner-head">
                      <div className="owner-avatar" aria-hidden="true">
                        {initials(owner.name)}
                      </div>
                      <div className="owner-info">
                        <strong>{owner.name}</strong>
                        <span>{owner.email}</span>
                        <small>
                          Cadastro em {formatDateTime(owner.createdAt)} · {totalOwnerSuggestions}{" "}
                          {pluralize(totalOwnerSuggestions, "sugestão", "sugestões")}
                        </small>
                      </div>
                      <div className="owner-side">
                        <span className={owner.active ? "badge badge-on" : "badge badge-off"}>
                          {owner.active ? "Conta ativa" : "Conta desativada"}
                        </span>
                        <OwnerActiveToggle ownerId={owner.id} active={owner.active} />
                      </div>
                    </div>

                    {owner.establishments.length === 0 ? (
                      <p className="owner-empty">Nenhum estabelecimento cadastrado.</p>
                    ) : (
                      <ul className="owner-establishments">
                        {owner.establishments.map((est) => {
                          const unread = est.suggestions.length;
                          return (
                            <li key={est.id}>
                              <div className="owner-est-info">
                                <strong>{est.name}</strong>
                                <span>
                                  {est._count.suggestions} {pluralize(est._count.suggestions, "sugestão", "sugestões")}
                                  {unread > 0 ? ` · ${unread} ${pluralize(unread, "nova", "novas")}` : ""}
                                  {!est.active ? " · QR pausado" : ""}
                                </span>
                              </div>
                              <Link href={`/admin/estabelecimentos/${est.id}`} className="btn btn-outline btn-sm">
                                Ver QR e sugestões
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {!owner.active ? (
                      <p className="notice notice-warn owner-warn">
                        Conta desativada: o login deste proprietário está bloqueado e os QR codes dele não aceitam novas
                        sugestões.
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="panel admin-recent" aria-labelledby="recent-title">
          <div className="panel-head">
            <h2 id="recent-title">Últimas sugestões</h2>
          </div>
          {recentSuggestions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-mark" aria-hidden="true">
                ?
              </div>
              <h3>Nada por aqui ainda</h3>
              <p>Quando alguém enviar uma sugestão por um QR code, as mais recentes aparecem nesta lista.</p>
            </div>
          ) : (
            <ul className="recent-list">
              {recentSuggestions.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/estabelecimentos/${s.establishment.id}`} className="recent-item">
                    <div className="recent-top">
                      <span className="recent-est">{s.establishment.name}</span>
                      {s.readAt ? <span className="badge badge-read">Lida</span> : <span className="badge badge-new">Nova</span>}
                    </div>
                    <p className="recent-message">{s.message}</p>
                    <div className="recent-meta">
                      <span>
                        {s.establishment.owner.name} · {formatDateTime(s.createdAt)}
                      </span>
                      {s.rating ? (
                        <span className="recent-rating">
                          {s.rating}/5 {ratingLabel(s.rating)}
                        </span>
                      ) : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="admin-note">
        O administrador não cria contas por aqui: o proprietário se cadastra sozinho, e você acompanha tudo e pode
        desativar contas se precisar.
      </p>
    </>
  );
}
