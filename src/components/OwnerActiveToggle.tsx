"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function OwnerActiveToggle({ ownerId, active }: { ownerId: string; active: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/owners/${ownerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível atualizar a conta.");
        return;
      }
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="owner-toggle">
      <button
        type="button"
        className={active ? "btn btn-ghost btn-sm" : "btn btn-outline btn-sm"}
        onClick={toggle}
        disabled={loading}
      >
        {loading ? "Aguarde..." : active ? "Desativar conta" : "Reativar conta"}
      </button>
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
