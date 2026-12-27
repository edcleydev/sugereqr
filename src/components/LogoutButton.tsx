"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({
  className = "btn btn-ghost btn-sm",
  label = "Sair",
}: {
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    if (loading) return;
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // mesmo se a rede falhar, segue para a página inicial
    }
    router.replace("/");
    router.refresh();
    setLoading(false);
  }

  return (
    <button type="button" className={className} onClick={onClick} disabled={loading}>
      {loading ? "Saindo..." : label}
    </button>
  );
}
