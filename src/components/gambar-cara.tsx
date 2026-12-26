const TEKS = { fill: "currentColor", fontSize: 13, fontWeight: 500 };

export function GambarMalam() {
  return (
    <svg viewBox="0 0 240 110" aria-hidden className="w-full max-w-60">
      <path
        d="M8 70H232"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
      <path
        d="M56 70C80 22 160 22 184 70Z"
        className="fill-kelopak"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M56 62V78M184 62V78" stroke="currentColor" strokeWidth="2" />
      <text x="56" y="98" textAnchor="middle" {...TEKS}>
        18.00
      </text>
      <text x="184" y="98" textAnchor="middle" {...TEKS}>
        jam tidur
      </text>
    </svg>
  );
}

const GERAKAN = [16, 30, 22, 38, 14, 28];

export function GambarGerakan() {
  return (
    <svg viewBox="0 0 240 110" aria-hidden className="w-full max-w-60">
      <rect x="104" y="18" width="128" height="52" className="fill-meja" />
      {GERAKAN.map((tinggi, i) => (
        <path
          key={i}
          d={`M${14 + i * 15} ${70 - tinggi}V70`}
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      ))}
      <path d="M8 74H232" stroke="currentColor" strokeWidth="2" />
      <text x="51" y="98" textAnchor="middle" {...TEKS}>
        bergerak
      </text>
      <text x="168" y="98" textAnchor="middle" {...TEKS}>
        diam, terbaca kosong
      </text>
    </svg>
  );
}

const BANYAK_KAMAR = 24;
const DIUJI = [9, 11, 14];

export function GambarKamar() {
  return (
    <svg viewBox="0 0 240 110" aria-hidden className="w-full max-w-60">
      {Array.from({ length: BANYAK_KAMAR }, (_, i) => (
        <rect
          key={i}
          x={10 + (i % 8) * 28}
          y={8 + Math.floor(i / 8) * 34}
          width="18"
          height="26"
          rx="3"
          className={DIUJI.includes(i) ? "fill-kelopak" : "fill-transparent"}
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity={DIUJI.includes(i) ? 1 : 0.3}
        />
      ))}
    </svg>
  );
}
