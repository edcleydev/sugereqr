import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { loadEnvFile } from "node:process";

// Carrega o .env da raiz quando o seed é rodado direto com tsx.
try {
  loadEnvFile();
} catch {
  // sem arquivo .env: usa as variáveis que já estiverem no ambiente
}

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@sugereqr.local").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "Administrador";

  if (password.length < 8) {
    throw new Error(
      "Defina ADMIN_PASSWORD com pelo menos 8 caracteres no .env antes de rodar o seed.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Se o admin já existe, atualiza a senha para a que está no .env (útil se esquecer).
  const admin = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN", active: true },
    create: { name, email, passwordHash, role: "ADMIN" },
  });

  console.log(`Admin pronto: ${admin.email}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
