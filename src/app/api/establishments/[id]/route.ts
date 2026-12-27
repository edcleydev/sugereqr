import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { establishmentUpdateSchema, firstIssue } from "@/lib/validation";
import { fail, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) return fail("Faça login para continuar.", 401);

  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = establishmentUpdateSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const establishment = await prisma.establishment.findUnique({ where: { id: params.id } });
  // Quem não é dono nem admin recebe "não encontrado" para não descobrir que o id existe.
  if (!establishment || (user.role !== "ADMIN" && establishment.ownerId !== user.id)) {
    return fail("Estabelecimento não encontrado.", 404);
  }

  const updated = await prisma.establishment.update({
    where: { id: establishment.id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
    },
    select: { id: true, name: true, active: true },
  });

  return ok({ establishment: updated });
}
