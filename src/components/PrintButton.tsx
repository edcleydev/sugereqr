"use client";

export function PrintButton({ className = "btn btn-dark" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      Imprimir cartaz
    </button>
  );
}
