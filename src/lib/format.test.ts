import { describe, expect, it } from "vitest";
import { firstName, formatDateTime, pluralize, ratingLabel } from "./format";

describe("formatDateTime", () => {
  it("mostra data e hora no fuso de Brasília", () => {
    const formatted = formatDateTime("2026-12-27T02:30:00.000Z");
    expect(formatted).toContain("26/12/2026");
    expect(formatted).toContain("23:30");
  });

  it("devolve vazio para data inválida", () => {
    expect(formatDateTime("nao-e-data")).toBe("");
  });
});

describe("rótulos", () => {
  it("traduz a nota", () => {
    expect(ratingLabel(5)).toBe("Excelente");
    expect(ratingLabel(1)).toBe("Muito ruim");
    expect(ratingLabel(null)).toBe("");
  });

  it("pega o primeiro nome", () => {
    expect(firstName("  Ana Maria Souza ")).toBe("Ana");
    expect(firstName("Ana")).toBe("Ana");
  });

  it("concorda singular e plural", () => {
    expect(pluralize(1, "sugestão nova", "sugestões novas")).toBe("sugestão nova");
    expect(pluralize(2, "sugestão nova", "sugestões novas")).toBe("sugestões novas");
    expect(pluralize(0, "sugestão nova", "sugestões novas")).toBe("sugestões novas");
  });
});
