"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function CreateEstablishmentForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/establishments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível criar o estabelecimento.");
        return;
      }
      setName("");
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={onSubmit}>
      <label htmlFor="new-establishment" className="sr-only">
        Nome do novo estabelecimento
      </label>
      <input
        id="new-establishment"
        className="input"
        placeholder="Nome do novo estabelecimento"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={80}
        required
        minLength={2}
      />
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Criando..." : "Adicionar estabelecimento"}
      </button>
      {error ? (
        <p className="error-box inline-form-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
