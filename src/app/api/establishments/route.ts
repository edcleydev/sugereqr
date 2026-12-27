import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { establishmentCreateSchema, firstIssue } from "@/lib/validation";
import { generatePublicToken } from "@/lib/tokens";
import { fail, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

const MAX_ESTABLISHMENTS_PER_OWNER = 15;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("Faça login para continuar.", 401);

  if (user.role === "ADMIN") {
    const establishments = await prisma.establishment.findMany({
      orderBy: { createdAt: "desc" },
      include: { owner: { select: { name: true, email: true } } },
    });
    return ok({ establishments });
  }

  const establishments = await prisma.establishment.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return ok({ establishments });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Faça login para continuar.", 401);
  if (user.role !== "OWNER") return fail("Apenas proprietários podem criar estabelecimentos.", 403);

  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = establishmentCreateSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const count = await prisma.establishment.count({ where: { ownerId: user.id } });
  if (count >= MAX_ESTABLISHMENTS_PER_OWNER) {
    return fail(`Você atingiu o limite de ${MAX_ESTABLISHMENTS_PER_OWNER} estabelecimentos.`, 409);
  }

  const establishment = await prisma.establishment.create({
    data: { ownerId: user.id, name: parsed.data.name, token: generatePublicToken() },
  });

  return ok({ establishment }, 201);
}
