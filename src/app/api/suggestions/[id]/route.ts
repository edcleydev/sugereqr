import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { markReadSchema, firstIssue } from "@/lib/validation";
import { fail, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) return fail("Faça login para continuar.", 401);

  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = markReadSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const suggestion = await prisma.suggestion.findUnique({
    where: { id: params.id },
    select: { id: true, establishment: { select: { ownerId: true } } },
  });

  if (!suggestion || (user.role !== "ADMIN" && suggestion.establishment.ownerId !== user.id)) {
    return fail("Sugestão não encontrada.", 404);
  }

  const updated = await prisma.suggestion.update({
    where: { id: suggestion.id },
    data: { readAt: parsed.data.read ? new Date() : null },
    select: { id: true, readAt: true },
  });

  return ok({ suggestion: updated });
}
