"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { formatDateTime, pluralize, ratingLabel } from "@/lib/format";

export type SuggestionItem = {
  id: string;
  rating: number | null;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export type EstablishmentViewProps = {
  establishment: {
    id: string;
    name: string;
    token: string;
    active: boolean;
    createdAt: string;
    owner: { name: string; email: string } | null;
    suggestions: SuggestionItem[];
  };
  publicUrl: string;
  basePath: string;
  backHref: string;
  backLabel: string;
};

function Stars({ rating, small = false }: { rating: number; small?: boolean }) {
  return (
    <span className={small ? "rating rating-sm" : "rating"} title={`Nota ${rating} de 5: ${ratingLabel(rating)}`}>
      <span aria-hidden="true">
        {"★".repeat(rating)}
        <span className="rating-off">{"★".repeat(5 - rating)}</span>
      </span>
      <span className="sr-only">{rating} de 5, {ratingLabel(rating)}</span>
    </span>
  );
}

export function EstablishmentView({
  establishment,
  publicUrl,
  basePath,
  backHref,
  backLabel,
}: EstablishmentViewProps) {
  const router = useRouter();
  const { id, name, token, active, owner, suggestions } = establishment;

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(name);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unreadCount = suggestions.filter((s) => !s.readAt).length;

  async function patchJson(url: string, body: Record<string, unknown>) {
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Não foi possível salvar a alteração.");
  }

  async function saveName() {
    if (busy) return;
    setError(null);
    const trimmed = nameDraft.trim();
    if (trimmed.length < 2) {
      setError("Informe o nome do estabelecimento.");
      return;
    }
    setBusy("name");
    try {
      await patchJson(`/api/establishments/${id}`, { name: trimmed });
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  }

  async function toggleActive() {
    if (busy) return;
    setError(null);
    setBusy("active");
    try {
      await patchJson(`/api/establishments/${id}`, { active: !active });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  }

  async function toggleRead(s: SuggestionItem) {
    if (busy) return;
    setError(null);
    setBusy(s.id);
    try {
      await patchJson(`/api/suggestions/${s.id}`, { read: !s.readAt });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="est-view">
      <Link href={backHref} className="back-link">
        ← {backLabel}
      </Link>

      <div className="est-heading">
        <div>
          {editing ? (
            <div className="rename-row">
              <label htmlFor="est-name" className="sr-only">
                Nome do estabelecimento
              </label>
              <input
                id="est-name"
                className="input input-title"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={80}
                autoFocus
              />
              <button type="button" className="btn btn-primary btn-sm" onClick={saveName} disabled={busy === "name"}>
                {busy === "name" ? "Salvando..." : "Salvar"}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEditing(false);
                  setNameDraft(name);
                }}
                disabled={busy === "name"}
              >
                Cancelar
              </button>
            </div>
          ) : (
            <h1 className="page-title">{name}</h1>
          )}
          <div className="est-meta">
            <span className={active ? "badge badge-on" : "badge badge-off"}>{active ? "Aceitando sugestões" : "Pausado"}</span>
            {owner ? (
              <span className="meta-text">
                Proprietário: <strong>{owner.name}</strong> ({owner.email})
              </span>
            ) : null}
          </div>
        </div>
        {!editing ? (
          <div className="est-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setNameDraft(name);
                setEditing(true);
              }}
            >
              Editar nome
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={toggleActive} disabled={busy === "active"}>
              {busy === "active" ? "Aguarde..." : active ? "Pausar QR" : "Reativar QR"}
            </button>
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="error-box" role="alert">
          {error}
        </p>
      ) : null}

      {!active ? (
        <p className="notice notice-warn">
          Este estabelecimento está pausado: o QR code não abre o formulário e o link público não aceita novas sugestões. As sugestões já recebidas continuam guardadas aqui.
        </p>
      ) : null}

      <div className="est-grid">
        <section className="panel qr-panel" aria-labelledby="qr-title">
          <div className="panel-head">
            <h2 id="qr-title">Seu QR code</h2>
            <span className="panel-tag">para imprimir</span>
          </div>
          <div className="qr-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/qr/${token}`} alt={`QR code para enviar sugestões sobre ${name}`} width={260} height={260} />
          </div>
          <p className="qr-caption">Quem escanear cai no formulário anônimo deste estabelecimento.</p>
          <div className="qr-actions">
            <Link href={`${basePath}/${id}/imprimir`} target="_blank" rel="noreferrer" className="btn btn-dark">
              Imprimir cartaz
            </Link>
            <a href={`/api/qr/${token}?download=1`} className="btn btn-outline">
              Baixar QR (SVG)
            </a>
          </div>
        </section>

        <section className="panel how-panel" aria-labelledby="how-title">
          <div className="panel-head">
            <h2 id="how-title">Como usar</h2>
          </div>
          <ol className="steps-mini">
            <li>
              <span className="step-num">1</span>
              <div>
                <strong>Imprima o cartaz</strong>
                <p>Fica pronto em folha A4, com o nome do seu estabelecimento e o QR grande. Coloque no balcão, na mesa ou na porta.</p>
              </div>
            </li>
            <li>
              <span className="step-num">2</span>
              <div>
                <strong>O cliente escaneia e escreve</strong>
                <p>Não precisa de aplicativo, cadastro nem login. Só câmera do celular e vontade de reclamar ou elogiar.</p>
              </div>
            </li>
            <li>
              <span className="step-num">3</span>
              <div>
                <strong>A sugestão cai aqui</strong>
                <p>Ela chega só para você, identificada apenas por este estabelecimento. Quem escreveu continua anônimo.</p>
              </div>
            </li>
          </ol>

          <div className="link-box">
            <span className="link-box-label">Link público deste QR</span>
            <div className="link-row">
              <code className="link-code">{publicUrl}</code>
              <CopyButton value={publicUrl} />
            </div>
            <p className="hint">Prefere compartilhar sem imprimir? Pode colar este link no Instagram, WhatsApp ou site.</p>
          </div>
        </section>
      </div>

      <section className="panel suggestions-panel" aria-labelledby="suggestions-title">
        <div className="suggestions-head">
          <div>
            <h2 id="suggestions-title">Sugestões recebidas</h2>
            <p className="panel-sub">
              {suggestions.length} {pluralize(suggestions.length, "sugestão", "sugestões")} no total
              {unreadCount > 0 ? `, ${unreadCount} ${pluralize(unreadCount, "nova", "novas")}` : ", todas lidas"}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => router.refresh()}>
            Atualizar
          </button>
        </div>

        {suggestions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-mark" aria-hidden="true">
              ?
            </div>
            <h3>Nenhuma sugestão ainda</h3>
            <p>Imprima o cartaz e deixe o QR code visível. Quando alguém enviar, a mensagem aparece aqui, sem nenhum dado de quem escreveu.</p>
          </div>
        ) : (
          <ul className="suggestion-list">
            {suggestions.map((s) => {
              const unread = !s.readAt;
              return (
                <li key={s.id} className={unread ? "suggestion suggestion-unread" : "suggestion"}>
                  <div className="suggestion-top">
                    <div className="suggestion-tags">
                      {unread ? <span className="badge badge-new">Nova</span> : <span className="badge badge-read">Lida</span>}
                      {s.rating ? <Stars rating={s.rating} small /> : null}
                    </div>
                    <span className="suggestion-date">{formatDateTime(s.createdAt)}</span>
                  </div>
                  <p className="suggestion-message">{s.message}</p>
                  <div className="suggestion-foot">
                    <span className="anon-tag">Enviada anonimamente</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleRead(s)}
                      disabled={busy === s.id}
                    >
                      {busy === s.id ? "Aguarde..." : unread ? "Marcar como lida" : "Marcar como não lida"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
