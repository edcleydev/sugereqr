"use client";

import { useState, type FormEvent } from "react";

const RATING_LABELS: Record<number, string> = {
  1: "Muito ruim",
  2: "Ruim",
  3: "Razoável",
  4: "Bom",
  5: "Excelente",
};

const MAX_MESSAGE = 600;

function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path
        d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.45 6.19 20.5 7.3 14.03 2.6 9.45l6.5-.95L12 2.6z"
        fill={filled ? "#FF7A45" : "transparent"}
        stroke={filled ? "#FF7A45" : "#C9BFAF"}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SuggestionForm({
  token,
  establishmentName,
}: {
  token: string;
  establishmentName: string;
}) {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setError("Escreva um pouco mais sobre sua sugestão.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, message: trimmed, rating: rating > 0 ? rating : null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível enviar sua sugestão agora.");
        setLoading(false);
        return;
      }
      setSent(true);
      setMessage("");
      setRating(0);
    } catch {
      setError("Falha de conexão. Confira sua internet e tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="thanks" role="status">
        <div className="thanks-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="34" height="34">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2>Sugestão enviada!</h2>
        <p>
          Obrigado por ajudar a melhorar <strong>{establishmentName}</strong>. Sua mensagem chegou de forma anônima.
        </p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setSent(false);
            setError(null);
          }}
        >
          Enviar outra sugestão
        </button>
      </div>
    );
  }

  return (
    <form className="suggestion-form" onSubmit={onSubmit}>
      <div className="field">
        <span className="label" id="rating-label">
          Como você avalia este lugar? <span className="label-optional">(opcional)</span>
        </span>
        <div className="stars" role="group" aria-labelledby="rating-label">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={rating >= n ? "star star-on" : "star"}
              aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}: ${RATING_LABELS[n]}`}
              aria-pressed={rating === n}
              onClick={() => setRating(rating === n ? 0 : n)}
            >
              <Star filled={rating >= n} />
            </button>
          ))}
          <span className="stars-text">{rating > 0 ? RATING_LABELS[rating] : "Toque nas estrelas para dar uma nota"}</span>
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor="suggestion-message">
          Sua sugestão ou reclamação
        </label>
        <textarea
          id="suggestion-message"
          className="textarea"
          placeholder="Ex.: O atendimento foi ótimo, mas o banheiro poderia estar mais limpo..."
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE))}
          rows={6}
          maxLength={MAX_MESSAGE}
          required
        />
        <div className="textarea-meta">
          <span>Não escreva dados pessoais se quiser continuar anônimo.</span>
          <span className={message.length > MAX_MESSAGE - 60 ? "counter counter-warn" : "counter"}>
            {message.length}/{MAX_MESSAGE}
          </span>
        </div>
      </div>

      {error ? (
        <p className="error-box" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
        {loading ? "Enviando..." : "Enviar sugestão anônima"}
      </button>

      <p className="privacy-note">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Envio anônimo: não pedimos nome, e-mail nem telefone, e não guardamos seu endereço de internet junto com a mensagem.
      </p>
    </form>
  );
}
