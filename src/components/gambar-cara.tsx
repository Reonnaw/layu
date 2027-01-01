import type { CSSProperties } from "react";

const TEKS = { fill: "currentColor", fontSize: 13, fontWeight: 500 };
const KANVAS = "w-full bingkai-gulir overflow-visible";

const urutan = (nomor: number) => ({ "--urutan": nomor }) as CSSProperties;

export function GambarMalam() {
  return (
    <svg viewBox="0 0 240 120" aria-hidden className={KANVAS}>
      <path
        d="M52 84A68 68 0 0 1 188 84"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
      <g className="origin-[120px_84px] gulir-gambar-[lintasi]">
        <circle cx="120" cy="16" r="13" className="fill-kelopak" />
        <circle cx="116" cy="12" r="2.5" className="fill-pangkal" />
        <circle cx="124" cy="19" r="3.5" className="fill-pangkal" />
      </g>
      <path
        d="M8 84H232"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M52 77V91M188 77V91" stroke="currentColor" strokeWidth="2" />
      <text x="52" y="110" textAnchor="middle" {...TEKS}>
        18.00
      </text>
      <text x="188" y="110" textAnchor="middle" {...TEKS}>
        jam tidur
      </text>
    </svg>
  );
}

const GERAKAN = [26, 48, 34, 62, 22, 44];

export function GambarGerakan() {
  return (
    <svg viewBox="0 0 240 120" aria-hidden className={KANVAS}>
      <rect
        x="108"
        y="18"
        width="124"
        height="66"
        rx="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
      {GERAKAN.map((tinggi, i) => (
        <path
          key={i}
          d={`M${16 + i * 15} ${80 - tinggi}V80`}
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          className="origin-[0_84px] gulir-gambar-[tumbuh]"
          style={urutan(i)}
        />
      ))}
      <path d="M8 84H232" stroke="currentColor" strokeWidth="2" />
      <text x="53" y="110" textAnchor="middle" {...TEKS}>
        bergerak
      </text>
      <text x="170" y="110" textAnchor="middle" {...TEKS}>
        diam, terbaca kosong
      </text>
    </svg>
  );
}

const BANYAK_KAMAR = 24;
const DIUJI = [9, 11, 14];

export function GambarKamar() {
  return (
    <svg viewBox="0 0 240 120" aria-hidden className={KANVAS}>
      {Array.from({ length: BANYAK_KAMAR }, (_, i) => {
        const letak = {
          x: 10 + (i % 8) * 28.5,
          y: 6 + Math.floor(i / 8) * 38,
          width: 20,
          height: 30,
          rx: 4,
        };
        const diuji = DIUJI.indexOf(i);
        return (
          <g key={i} stroke="currentColor" strokeWidth="2">
            <rect {...letak} fill="none" strokeOpacity="0.35" />
            {diuji >= 0 && (
              <rect
                {...letak}
                className="fill-kelopak gulir-gambar-[tampak]"
                style={urutan(diuji * 2)}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
