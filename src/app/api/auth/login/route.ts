import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema, firstIssue } from "@/lib/validation";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  sessionCookieOptions,
  type Role,
} from "@/lib/auth";
import { clientIp, fail, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// Hash "falso" para gastar tempo parecido quando o e-mail não existe.
const DUMMY_HASH = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8aYVrRR0hR5D5Z9p1eK3E7G6mQ9O0e";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return fail("Dados inválidos.", 400);

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 400);

  const { email, password, adminOnly } = parsed.data;

  const limit = rateLimit(`login:${clientIp(req)}:${email}`, 10, 5 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Muitas tentativas de login. Aguarde alguns minutos e tente de novo.", 429);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const validPassword = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !validPassword) {
    return fail("E-mail ou senha incorretos.", 401);
  }

  if (adminOnly && user.role !== "ADMIN") {
    return fail("E-mail ou senha incorretos.", 401);
  }

  if (!user.active) {
    return fail("Esta conta está desativada. Fale com o administrador.", 403);
  }

  const role: Role = user.role === "ADMIN" ? "ADMIN" : "OWNER";
  const token = await createSessionToken(user.id, role);
  const response = NextResponse.json({
    ok: true,
    user: { id: user.id, name: user.name, email: user.email, role },
  });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(SESSION_MAX_AGE_SECONDS));
  return response;
}
