import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema, firstIssue } from "@/lib/validation";
import { generatePublicToken } from "@/lib/tokens";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/auth";
import { clientIp, fail, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limit = rateLimit(`register:${clientIp(req)}`, 20, 60 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Muitas tentativas de cadastro. Aguarde alguns minutos e tente de novo.", 429);
  }

  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const { name, email, password, establishmentName } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return fail("Este e-mail já está cadastrado. Faça login para continuar.", 409);

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "OWNER",
        establishments: {
          create: { name: establishmentName, token: generatePublicToken() },
        },
      },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = await createSessionToken(user.id, "OWNER");
    const response = NextResponse.json(
      { ok: true, user: { id: user.id, name: user.name, email: user.email, role: "OWNER" } },
      { status: 201 },
    );
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(SESSION_MAX_AGE_SECONDS));
    return response;
  } catch (err) {
    if (typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002") {
      return fail("Este e-mail já está cadastrado. Faça login para continuar.", 409);
    }
    console.error("register error", err);
    return fail("Não foi possível criar a conta agora. Tente de novo.", 500);
  }
}
