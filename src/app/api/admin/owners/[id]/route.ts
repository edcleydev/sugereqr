import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ownerActiveSchema, firstIssue } from "@/lib/validation";
import { fail, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

/** Só o administrador pode ativar ou desativar a conta de um proprietário. */
export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) return fail("Faça login para continuar.", 401);
  if (user.role !== "ADMIN") return fail("Acesso restrito ao administrador.", 403);

  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = ownerActiveSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const owner = await prisma.user.findUnique({
    where: { id: params.id },
    select: { id: true, role: true },
  });
  if (!owner || owner.role !== "OWNER") return fail("Proprietário não encontrado.", 404);

  const updated = await prisma.user.update({
    where: { id: owner.id },
    data: { active: parsed.data.active },
    select: { id: true, active: true },
  });

  return ok({ owner: updated });
}
