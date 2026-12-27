import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Poster } from "@/components/Poster";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Imprimir cartaz do QR code" };
export const dynamic = "force-dynamic";

export default async function OwnerPrintPage({ params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) redirect("/entrar");

  const est = await prisma.establishment.findUnique({
    where: { id: params.id },
    select: { id: true, ownerId: true, name: true, token: true, active: true, owner: { select: { active: true } } },
  });
  if (!est || est.ownerId !== user.id) notFound();

  return (
    <Poster
      establishmentName={est.name}
      qrSrc={`/api/qr/${est.token}`}
      backHref={`/painel/estabelecimentos/${est.id}`}
      available={est.active && est.owner.active}
    />
  );
}
