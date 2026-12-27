import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

function buildMockQr(): Array<[number, number]> {
  const size = 21;
  const cells: Array<[number, number]> = [];
  const inFinder = (x: number, y: number) =>
    [
      [0, 0],
      [size - 7, 0],
      [0, size - 7],
    ].some(([zx, zy]) => x >= zx && x < zx + 7 && y >= zy && y < zy + 7);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inFinder(x, y)) continue;
      const v = (x * 11 + y * 17 + ((x * y) % 7) * 5 + ((x + y) % 3)) % 9;
      if (v < 5) cells.push([x, y]);
    }
  }
  return cells;
}

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={7} height={7} rx={1.3} fill="#16181D" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={0.7} fill="#FFFFFF" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.5} fill="#16181D" />
    </g>
  );
}

function HeroQr() {
  const cells = buildMockQr();
  return (
    <svg viewBox="-1 -1 23 23" className="hero-qr-svg" role="img" aria-label="Ilustração de um QR code de sugestões">
      <rect x={-1} y={-1} width={23} height={23} rx={2.4} fill="#FFFFFF" />
      <Finder x={0} y={0} />
      <Finder x={14} y={0} />
      <Finder x={0} y={14} />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 0.08} y={y + 0.08} width={0.84} height={0.84} rx={0.24} fill="#16181D" />
      ))}
    </svg>
  );
}

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* HERO */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> Sugestões anônimas por QR code
              </span>
              <h1>
                Sua opinião melhora este lugar.
                <span className="hero-accent"> Sem precisar dizer quem é.</span>
              </h1>
              <p className="hero-lead">
                Um QR code no balcão, na mesa ou na porta. O cliente aponta a câmera, escreve o que pensa e a mensagem
                chega direto para o dono do estabelecimento.
              </p>
              <div className="hero-cta">
                <Link href="/cadastro" className="btn btn-primary btn-lg">
                  Quero receber sugestões
                </Link>
                <Link href="/entrar" className="btn btn-ghost btn-lg">
                  Já tenho conta
                </Link>
              </div>
              <ul className="hero-points">
                <li>Grátis para começar</li>
                <li>Sem app para o cliente</li>
                <li>Anônimo de verdade</li>
              </ul>
            </div>

            <div className="hero-visual" aria-hidden="false">
              <div className="hero-blob" aria-hidden="true" />
              <div className="hero-card">
                <div className="hero-card-top">
                  <span className="hero-card-brand">
                    Sugere<span>QR</span>
                  </span>
                  <span className="hero-card-pill">anônimo</span>
                </div>
                <p className="hero-card-kicker">SUA OPINIÃO CONTA</p>
                <h2 className="hero-card-title">Café Aurora</h2>
                <p className="hero-card-text">Tem uma sugestão? Aponte a câmera e escreva o que pensa.</p>
                <div className="hero-card-qr">
                  <HeroQr />
                </div>
                <p className="hero-card-foot">Escaneie com a câmera do celular</p>
              </div>
              <div className="hero-float hero-float-1">
                <span className="float-dot" />
                <div>
                  <strong>Nova sugestão</strong>
                  <span>&ldquo;O café estava ótimo, mas faltou lugar para sentar.&rdquo;</span>
                </div>
              </div>
              <div className="hero-float hero-float-2">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                Quem enviou continua anônimo
              </div>
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section className="section" id="como-funciona">
          <div className="container">
            <div className="section-head">
              <span className="kicker">Como funciona</span>
              <h2>Do celular do cliente ao seu painel em três passos.</h2>
            </div>
            <div className="steps-grid">
              <article className="step-card">
                <span className="step-big">01</span>
                <h3>O cliente escaneia</h3>
                <p>O QR code fica no seu estabelecimento e abre uma página de sugestões com o seu nome. Sem instalar nada.</p>
              </article>
              <article className="step-card">
                <span className="step-big">02</span>
                <h3>Escreve o que pensa</h3>
                <p>Pode dar uma nota de 1 a 5 estrelas e contar o que gostou ou o que poderia melhorar. Não precisa de cadastro, nome ou e-mail.</p>
              </article>
              <article className="step-card">
                <span className="step-big">03</span>
                <h3>Você recebe no painel</h3>
                <p>Cada QR está ligado a um estabelecimento seu. A sugestão aparece só no seu painel, marcada como nova, para você ler e resolver.</p>
              </article>
            </div>
          </div>
        </section>

        {/* PARA PROPRIETÁRIOS */}
        <section className="section section-owner">
          <div className="container owner-grid">
            <div className="owner-copy">
              <span className="kicker">Para proprietários</span>
              <h2>Um canal direto com quem frequenta o seu espaço.</h2>
              <p className="section-lead">
                Cadastre-se, imprima o cartaz e deixe o QR trabalhar. O painel mostra todas as sugestões recebidas, com a
                data e a nota de cada uma.
              </p>
              <ul className="check-list">
                <li>
                  <strong>Um QR code por estabelecimento.</strong> Se você tem duas unidades, cada uma recebe as próprias sugestões.
                </li>
                <li>
                  <strong>Cada sugestão vai para o dono certo.</strong> O QR carrega um código único ligado à sua conta.
                </li>
                <li>
                  <strong>Cartaz pronto para imprimir.</strong> Página em A4, com o nome do seu negócio e o QR em destaque.
                </li>
                <li>
                  <strong>Organize o que já leu.</strong> Marque as sugestões como lidas e veja quantas ainda são novas.
                </li>
              </ul>
              <Link href="/cadastro" className="btn btn-primary btn-lg">
                Cadastrar meu estabelecimento
              </Link>
            </div>

            <div className="owner-demo" aria-hidden="true">
              <div className="demo-head">
                <span className="demo-title">Sugestões recebidas</span>
                <span className="demo-count">2 novas</span>
              </div>
              <div className="demo-item demo-item-new">
                <div className="demo-item-top">
                  <span className="badge badge-new">Nova</span>
                  <span className="stars-static">★★★★★</span>
                  <span className="demo-date">hoje, 14h32</span>
                </div>
                <p>&ldquo;O atendimento foi excelente. Só senti falta de mais opções sem açúcar no cardápio.&rdquo;</p>
                <span className="demo-anon">Enviada anonimamente</span>
              </div>
              <div className="demo-item demo-item-new">
                <div className="demo-item-top">
                  <span className="badge badge-new">Nova</span>
                  <span className="stars-static">★★★</span>
                  <span className="demo-date">hoje, 11h08</span>
                </div>
                <p>&ldquo;O som ambiente fica alto demais à tarde. Dá para baixar um pouco?&rdquo;</p>
                <span className="demo-anon">Enviada anonimamente</span>
              </div>
              <div className="demo-item">
                <div className="demo-item-top">
                  <span className="badge badge-read">Lida</span>
                  <span className="stars-static">★★★★</span>
                  <span className="demo-date">ontem, 19h45</span>
                </div>
                <p>&ldquo;Adorei o espaço novo e o Wi-Fi funcionando bem.&rdquo;</p>
                <span className="demo-anon">Enviada anonimamente</span>
              </div>
            </div>
          </div>
        </section>

        {/* PRIVACIDADE */}
        <section className="privacy-section">
          <div className="container privacy-grid">
            <div>
              <span className="kicker kicker-light">Anonimato de verdade</span>
              <h2>O anonimato não é só uma promessa. É como fomos construídos.</h2>
              <p className="privacy-lead">
                Para uma crítica sincera, a pessoa precisa se sentir segura. Por isso a página de sugestões não pergunta
                quem é e não guarda pistas de quem enviou.
              </p>
            </div>
            <ul className="privacy-list">
              <li>
                <span className="privacy-num">1</span>
                <div>
                  <strong>Não pedimos cadastro.</strong>
                  <p>Nenhum nome, e-mail, telefone ou login é solicitado.</p>
                </div>
              </li>
              <li>
                <span className="privacy-num">2</span>
                <div>
                  <strong>Não ligamos a mensagem ao seu endereço de internet.</strong>
                  <p>O texto fica ligado apenas ao estabelecimento. Não guardamos IP nem dados do aparelho junto com a sugestão.</p>
                </div>
              </li>
              <li>
                <span className="privacy-num">3</span>
                <div>
                  <strong>Sem rastreadores.</strong>
                  <p>Nada de cookies de marketing ou anúncios na página pública.</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="section cta-final">
          <div className="container cta-box">
            <div>
              <h2>Pronto para ouvir seus clientes?</h2>
              <p>Crie sua conta gratuitamente, imprima seu primeiro cartaz e comece a receber sugestões hoje.</p>
            </div>
            <div className="cta-actions">
              <Link href="/cadastro" className="btn btn-dark btn-lg">
                Criar minha conta
              </Link>
              <Link href="/entrar" className="btn btn-outline btn-lg">
                Entrar
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">
            Sugere<span>QR</span>
          </span>
          <span className="footer-text">Sugestões anônimas que ajudam pequenos negócios a melhorar.</span>
        </div>
      </footer>
    </>
  );
}
