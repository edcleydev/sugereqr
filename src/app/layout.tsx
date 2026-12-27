import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SugereQR | Sua opinião, sem se identificar",
    template: "%s | SugereQR",
  },
  description:
    "QR code para receber sugestões anônimas dos seus clientes. Cada sugestão chega direto ao dono do estabelecimento, sem cadastro e sem identificar quem escreveu.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FBF7F0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
