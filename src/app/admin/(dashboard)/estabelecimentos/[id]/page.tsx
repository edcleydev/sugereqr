import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EstablishmentView } from "@/components/EstablishmentView";
import { prisma } from "@/lib/prisma";
import { getAppUrl, publicSuggestionUrl } from "@/lib/tokens";

export const metadata: Metadata = { title: "Estabelecimento (admin)" };
export const dynamic = "force-dynamic";

export default async function AdminEstablishmentPage({ params }: { params: { id: string } }) {
  const est = await prisma.establishment.findUnique({
    where: { id: params.id },
    include: {
      owner: { select: { name: true, email: true } },
      suggestions: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!est) notFound();

  return (
    <EstablishmentView
      establishment={{
        id: est.id,
        name: est.name,
        token: est.token,
        active: est.active,
        createdAt: est.createdAt.toISOString(),
        owner: { name: est.owner.name, email: est.owner.email },
        suggestions: est.suggestions.map((s) => ({
          id: s.id,
          rating: s.rating,
          message: s.message,
          readAt: s.readAt ? s.readAt.toISOString() : null,
          createdAt: s.createdAt.toISOString(),
        })),
      }}
      publicUrl={publicSuggestionUrl(getAppUrl(), est.token)}
      basePath="/admin/estabelecimentos"
      backHref="/admin"
      backLabel="Visão geral"
    />
  );
}
