import Link from "next/link";
import { PrintButton } from "@/components/PrintButton";

/** Cartaz A4 para imprimir e colocar no estabelecimento. */
export function Poster({
  establishmentName,
  qrSrc,
  backHref,
  available = true,
}: {
  establishmentName: string;
  qrSrc: string;
  backHref: string;
  available?: boolean;
}) {
  if (!available) {
    return (
      <div className="print-stage">
        <div className="print-toolbar no-print">
          <Link href={backHref} className="btn btn-ghost">
            ← Voltar ao painel
          </Link>
        </div>
        <div className="panel empty-state print-unavailable">
          <div className="empty-mark" aria-hidden="true">
            !
          </div>
          <h3>QR code pausado no momento</h3>
          <p>
            Reative o QR code de <strong>{establishmentName}</strong> para gerar e imprimir o cartaz. Assim ninguém
            imprime um código que não aceita sugestões.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="print-stage">
      <div className="print-toolbar no-print">
        <Link href={backHref} className="btn btn-ghost">
          ← Voltar ao painel
        </Link>
        <p className="print-tip">Dica: na janela de impressão, escolha papel A4 e mantenha as margens padrão.</p>
        <PrintButton />
      </div>

      <article className="poster" aria-label={`Cartaz de sugestões de ${establishmentName}`}>
        <header className="poster-top">
          <span className="poster-brand">
            Sugere<span>QR</span>
          </span>
          <span className="poster-anon-pill">100% anônimo</span>
        </header>

        <div className="poster-body">
          <p className="poster-kicker">SUA OPINIÃO CONTA</p>
          <h1 className="poster-title">{establishmentName}</h1>
          <p className="poster-lead">Tem uma sugestão, uma reclamação ou um elogio? Aponte a câmera do celular e escreva o que pensa.</p>

          <div className="poster-qr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrSrc} alt="QR code para enviar sugestões" width={320} height={320} />
          </div>

          <p className="poster-scan">Escaneie com a câmera do celular</p>
          <p className="poster-sub">Não precisa instalar aplicativo nem criar conta.</p>
        </div>

        <footer className="poster-foot">
          <div className="poster-foot-item">
            <strong>Sem nome.</strong>
            <span>Você não se identifica.</span>
          </div>
          <div className="poster-foot-item">
            <strong>Sem cadastro.</strong>
            <span>Só escrever e enviar.</span>
          </div>
          <div className="poster-foot-item">
            <strong>Direto para o dono.</strong>
            <span>Sua mensagem chega a quem cuida daqui.</span>
          </div>
        </footer>
      </article>
    </div>
  );
}
