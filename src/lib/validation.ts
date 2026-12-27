import { z } from "zod";

export const emailSchema = z
  .string({ required_error: "Informe um e-mail." })
  .trim()
  .toLowerCase()
  .email("Informe um e-mail válido.")
  .max(160, "O e-mail é longo demais.");

export const passwordSchema = z
  .string({ required_error: "Informe uma senha." })
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(72, "A senha pode ter no máximo 72 caracteres.");

export const registerSchema = z.object({
  name: z
    .string({ required_error: "Informe seu nome." })
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "O nome é longo demais."),
  email: emailSchema,
  password: passwordSchema,
  establishmentName: z
    .string({ required_error: "Informe o nome do estabelecimento." })
    .trim()
    .min(2, "Informe o nome do estabelecimento.")
    .max(80, "O nome do estabelecimento é longo demais."),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: "Informe a senha." })
    .min(1, "Informe a senha.")
    .max(72, "Senha inválida."),
  adminOnly: z.boolean().optional(),
});

export const establishmentCreateSchema = z.object({
  name: z
    .string({ required_error: "Informe o nome do estabelecimento." })
    .trim()
    .min(2, "Informe o nome do estabelecimento.")
    .max(80, "O nome do estabelecimento é longo demais."),
});

export const establishmentUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Informe o nome do estabelecimento.")
      .max(80, "O nome do estabelecimento é longo demais.")
      .optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => data.name !== undefined || data.active !== undefined, {
    message: "Nada para atualizar.",
  });

export const suggestionSchema = z.object({
  token: z
    .string({ required_error: "QR code inválido." })
    .trim()
    .min(8, "QR code inválido.")
    .max(64, "QR code inválido.")
    .regex(/^[A-Za-z0-9_-]+$/, "QR code inválido."),
  rating: z
    .union([z.number().int("Nota inválida.").min(1, "Nota inválida.").max(5, "Nota inválida."), z.null()])
    .optional(),
  message: z
    .string({ required_error: "Escreva sua sugestão." })
    .trim()
    .min(3, "Escreva um pouco mais sobre sua sugestão.")
    .max(600, "A sugestão pode ter no máximo 600 caracteres."),
});

export const markReadSchema = z.object({
  read: z.boolean({ required_error: "Informe se a sugestão foi lida." }),
});

export const ownerActiveSchema = z.object({
  active: z.boolean({ required_error: "Informe se a conta deve ficar ativa." }),
});

/** Pega a primeira mensagem de erro legível de um erro do Zod. */
export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Dados inválidos.";
}
