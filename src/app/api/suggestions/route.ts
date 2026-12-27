import { prisma } from "@/lib/prisma";
import { suggestionSchema, firstIssue } from "@/lib/validation";
import { fail, ok, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Envio público e anônimo de sugestão.
 * O único vínculo é com o estabelecimento dono do token do QR code.
 * Nenhum dado de quem enviou é gravado: sem nome, e-mail, IP, cookie ou aparelho.
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = suggestionSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const { token, rating, message } = parsed.data;

  // Limite por QR code, guardado apenas na memória e sem relação com a mensagem.
  const limit = rateLimit(`suggestion:${token}`, 6, 10 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Muitas sugestões em pouco tempo. Aguarde alguns minutos e tente de novo.", 429);
  }

  const establishment = await prisma.establishment.findUnique({
    where: { token },
    select: { id: true, active: true, owner: { select: { active: true } } },
  });

  if (!establishment || !establishment.active || !establishment.owner.active) {
    return fail("Este link de sugestões não está ativo no momento.", 404);
  }

  const suggestion = await prisma.suggestion.create({
    data: {
      establishmentId: establishment.id,
      rating: rating ?? null,
      message,
    },
    select: { id: true, createdAt: true },
  });

  return ok({ suggestion: { id: suggestion.id, createdAt: suggestion.createdAt } }, 201);
}
