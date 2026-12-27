import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { SuggestionForm } from "@/components/SuggestionForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = { params: { token: string } };

async function findActiveEstablishment(token: string) {
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(token)) return null;
  return prisma.establishment.findUnique({
    where: { token },
    select: { name: true, token: true, active: true, owner: { select: { active: true } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const est = await findActiveEstablishment(params.token);
  return {
    title: est ? `Envie sua sugestão para ${est.name}` : "Sugestão anônima",
    robots: { index: false, follow: false },
  };
}

export default async function PublicSuggestionPage({ params }: Props) {
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(params.token)) notFound();

  const est = await findActiveEstablishment(params.token);

  if (!est || !est.active || !est.owner.active) {
    return (
      <main className="public-main">
        <header className="public-header">
          <Logo />
        </header>
        <div className="public-wrap">
          <div className="public-card public-expired">
            <div className="empty-mark" aria-hidden="true">
              !
            </div>
            <h1>Este link de sugestões não está ativo</h1>
            <p>
              O QR code pode ter sido pausado ou o endereço está incompleto. Se você escaneou o cartaz em um
              estabelecimento, avise a equipe de lá.
            </p>
          </div>
          <p className="public-footer">
            Enviado por <strong>SugereQR</strong>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="public-main">
      <header className="public-header">
        <Logo />
      </header>
      <div className="public-wrap">
        <div className="public-card">
          <div className="public-top">
            <span className="public-eyebrow">
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Sugestão anônima
            </span>
            <h1 className="public-title">{est.name}</h1>
            <p className="public-sub">
              O que poderia melhorar por aqui? Escreva com liberdade: sua mensagem vai direto para quem cuida do lugar e
              você não precisa se identificar.
            </p>
          </div>
          <SuggestionForm token={est.token} establishmentName={est.name} />
        </div>
        <p className="public-footer">
          Enviado por <strong>SugereQR</strong> · <Link href="/">Conheça</Link>
        </p>
      </div>
    </main>
  );
}
