import { describe, expect, it } from "vitest";
import { generatePublicToken, normalizeBaseUrl, publicSuggestionUrl } from "./tokens";

describe("tokens", () => {
  it("gera códigos aleatórios, seguros para URL e diferentes entre si", () => {
    const a = generatePublicToken();
    const b = generatePublicToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{20,}$/);
    expect(a).not.toBe(b);
  });

  it("monta o link público sem barra duplicada", () => {
    expect(publicSuggestionUrl("https://sugereqr.app/", "abcDEF123")).toBe("https://sugereqr.app/s/abcDEF123");
  });

  it("exige http ou https no endereço base", () => {
    expect(normalizeBaseUrl(" http://localhost:3100/ ")).toBe("http://localhost:3100");
    expect(() => normalizeBaseUrl("localhost:3100")).toThrow();
  });
});
