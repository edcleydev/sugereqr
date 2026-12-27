import { describe, expect, it } from "vitest";
import {
  establishmentUpdateSchema,
  loginSchema,
  markReadSchema,
  registerSchema,
  suggestionSchema,
} from "./validation";

describe("registerSchema", () => {
  const valid = {
    name: "Ana Souza",
    email: "Ana@Exemplo.com ",
    password: "senha-forte-1",
    establishmentName: "Café Aurora",
  };

  it("aceita cadastro válido e normaliza o e-mail", () => {
    const parsed = registerSchema.parse(valid);
    expect(parsed.email).toBe("ana@exemplo.com");
    expect(parsed.name).toBe("Ana Souza");
  });

  it("recusa senha curta", () => {
    const result = registerSchema.safeParse({ ...valid, password: "1234567" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].message).toContain("8 caracteres");
  });

  it("recusa e-mail inválido", () => {
    expect(registerSchema.safeParse({ ...valid, email: "nao-e-email" }).success).toBe(false);
  });

  it("recusa nome de estabelecimento vazio", () => {
    expect(registerSchema.safeParse({ ...valid, establishmentName: "  " }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("aceita adminOnly opcional", () => {
    expect(loginSchema.parse({ email: "a@b.com", password: "123" }).adminOnly).toBeUndefined();
    expect(loginSchema.parse({ email: "a@b.com", password: "123", adminOnly: true }).adminOnly).toBe(true);
  });

  it("exige senha", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "" }).success).toBe(false);
  });
});

describe("suggestionSchema", () => {
  const token = "AbCdEfGhIjKlMnOpQrStUv";
  const valid = { token, message: "  Ótimo atendimento, mas faltou espaço.  ", rating: 5 };

  it("aceita sugestão válida, remove espaços das pontas e ignora campos extras", () => {
    const parsed = suggestionSchema.parse({ ...valid, name: "Fulano", email: "x@y.com", ip: "1.2.3.4" });
    expect(parsed.message).toBe("Ótimo atendimento, mas faltou espaço.");
    expect(parsed.rating).toBe(5);
    expect(Object.keys(parsed).sort()).toEqual(["message", "rating", "token"]);
    expect("name" in parsed).toBe(false);
  });

  it("aceita nota nula ou ausente", () => {
    expect(suggestionSchema.parse({ token, message: "Boa", rating: null }).rating).toBeNull();
    expect(suggestionSchema.parse({ token, message: "Boa" }).rating).toBeUndefined();
  });

  it("recusa mensagem curta ou longa demais", () => {
    expect(suggestionSchema.safeParse({ token, message: " oi " }).success).toBe(false);
    expect(suggestionSchema.safeParse({ token, message: "a".repeat(601) }).success).toBe(false);
    expect(suggestionSchema.safeParse({ token, message: "a".repeat(600) }).success).toBe(true);
  });

  it("recusa nota fora de 1 a 5 ou fracionada", () => {
    expect(suggestionSchema.safeParse({ token, message: "Boa", rating: 0 }).success).toBe(false);
    expect(suggestionSchema.safeParse({ token, message: "Boa", rating: 6 }).success).toBe(false);
    expect(suggestionSchema.safeParse({ token, message: "Boa", rating: 4.5 }).success).toBe(false);
  });

  it("recusa token com caracteres estranhos", () => {
    expect(suggestionSchema.safeParse({ token: "../../etc/passwd", message: "Boa" }).success).toBe(false);
    expect(suggestionSchema.safeParse({ token: "curto", message: "Boa" }).success).toBe(false);
  });
});

describe("outros esquemas", () => {
  it("atualização de estabelecimento exige algo para mudar", () => {
    expect(establishmentUpdateSchema.safeParse({}).success).toBe(false);
    expect(establishmentUpdateSchema.safeParse({ active: false }).success).toBe(true);
    expect(establishmentUpdateSchema.safeParse({ name: "Novo nome" }).success).toBe(true);
  });

  it("marcar como lida exige booleano", () => {
    expect(markReadSchema.safeParse({ read: true }).success).toBe(true);
    expect(markReadSchema.safeParse({ read: "sim" }).success).toBe(false);
  });
});
