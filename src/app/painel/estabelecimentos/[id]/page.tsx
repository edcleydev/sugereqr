import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { EstablishmentView } from "@/components/EstablishmentView";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAppUrl, publicSuggestionUrl } from "@/lib/tokens";

export const metadata: Metadata = { title: "Estabelecimento" };
export const dynamic = "force-dynamic";

export default async function OwnerEstablishmentPage({ params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) redirect("/entrar");

  const est = await prisma.establishment.findUnique({
    where: { id: params.id },
    include: { suggestions: { orderBy: { createdAt: "desc" } } },
  });

  // Um proprietário nunca consegue abrir estabelecimento de outro pelo link direto.
  if (!est || est.ownerId !== user.id) notFound();

  return (
    <EstablishmentView
      establishment={{
        id: est.id,
        name: est.name,
        token: est.token,
        active: est.active,
        createdAt: est.createdAt.toISOString(),
        owner: null,
        suggestions: est.suggestions.map((s) => ({
          id: s.id,
          rating: s.rating,
          message: s.message,
          readAt: s.readAt ? s.readAt.toISOString() : null,
          createdAt: s.createdAt.toISOString(),
        })),
      }}
      publicUrl={publicSuggestionUrl(getAppUrl(), est.token)}
      basePath="/painel/estabelecimentos"
      backHref="/painel"
      backLabel="Meus estabelecimentos"
    />
  );
}
