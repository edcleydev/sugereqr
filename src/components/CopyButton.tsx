"use client";

import { useState } from "react";

export function CopyButton({ value, label = "Copiar link" }: { value: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
      setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 3000);
    }
  }

  return (
    <button type="button" className="btn btn-outline btn-sm" onClick={copy}>
      {state === "copied" ? "Link copiado!" : state === "error" ? "Não deu para copiar" : label}
    </button>
  );
}
