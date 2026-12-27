import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={light ? "brand brand-light" : "brand"} aria-label="SugereQR, página inicial">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="36" height="36" role="presentation">
          <rect width="40" height="40" rx="11" fill="#FF7A45" />
          <g fill="#16181D">
            <rect x="8" y="8" width="10" height="10" rx="2.2" />
            <rect x="22" y="8" width="10" height="10" rx="2.2" />
            <rect x="8" y="22" width="10" height="10" rx="2.2" />
            <rect x="22" y="22" width="4.5" height="4.5" rx="1.2" />
            <rect x="28" y="28" width="4.5" height="4.5" rx="1.2" />
          </g>
          <g fill="#FFF7EC">
            <rect x="11.2" y="11.2" width="3.6" height="3.6" rx="0.8" />
            <rect x="25.2" y="11.2" width="3.6" height="3.6" rx="0.8" />
            <rect x="11.2" y="25.2" width="3.6" height="3.6" rx="0.8" />
          </g>
        </svg>
      </span>
      <span className="brand-name">
        Sugere<span>QR</span>
      </span>
    </Link>
  );
}
