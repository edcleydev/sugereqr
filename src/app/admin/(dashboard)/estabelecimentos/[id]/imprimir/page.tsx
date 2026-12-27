import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Poster } from "@/components/Poster";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Imprimir cartaz do QR code (admin)" };
export const dynamic = "force-dynamic";

export default async function AdminPrintPage({ params }: { params: { id: string } }) {
  const est = await prisma.establishment.findUnique({
    where: { id: params.id },
    select: { id: true, name: true, token: true, active: true, owner: { select: { active: true } } },
  });
  if (!est) notFound();

  return (
    <Poster
      establishmentName={est.name}
      qrSrc={`/api/qr/${est.token}`}
      backHref={`/admin/estabelecimentos/${est.id}`}
      available={est.active && est.owner.active}
    />
  );
}
