import { randomBytes } from "crypto";

/** Código público e aleatório (128 bits) que identifica cada estabelecimento dentro do QR. */
export function generatePublicToken(): string {
  return randomBytes(16).toString("base64url");
}

export function normalizeBaseUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error("APP_URL precisa começar com http:// ou https://");
  }
  return trimmed;
}

export function getAppUrl(): string {
  return normalizeBaseUrl(process.env.APP_URL || "http://localhost:3100");
}

export function publicSuggestionUrl(baseUrl: string, token: string): string {
  return `${normalizeBaseUrl(baseUrl)}/s/${token}`;
}
