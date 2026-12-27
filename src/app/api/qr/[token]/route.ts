import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { getAppUrl, publicSuggestionUrl } from "@/lib/tokens";

export const dynamic = "force-dynamic";

type Params = { params: { token: string } };

/** Gera o QR code em SVG com o endereço público da página de sugestões do estabelecimento. */
export async function GET(req: Request, { params }: Params) {
  const establishment = await prisma.establishment.findUnique({
    where: { token: params.token },
    select: { name: true, token: true, active: true, owner: { select: { active: true } } },
  });

  if (!establishment || !establishment.active || !establishment.owner.active) {
    return NextResponse.json({ ok: false, error: "QR code não encontrado ou pausado." }, { status: 404 });
  }

  const url = publicSuggestionUrl(getAppUrl(), establishment.token);

  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#16181D", light: "#FFFFFF" },
  });

  const download = new URL(req.url).searchParams.get("download") === "1";
  const headers: Record<string, string> = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": "public, max-age=600",
  };

  if (download) {
    const safeName = establishment.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase()
      .slice(0, 40);
    headers["Content-Disposition"] = `attachment; filename="qrcode-${safeName || "estabelecimento"}.svg"`;
  }

  return new NextResponse(svg, { status: 200, headers });
}
