import { lengkungTangkai, RUAS_TEMPAT_DAUN } from "./lengkung";
import { TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

// Sepuluh satuan gambar per sentimeter, dengan bingkai yang sama dengan kamera adegan 3D.
const SKALA = 10;
const HELAI = Array.from({ length: 8 }, (_, i) => i * 45);
const BENTUK = "M0 -12C-22 -24 -20 -46 0 -50C20 -46 22 -24 0 -12Z";

const antara = (segar: number, layu: number, t: number) =>
  segar + (layu - segar) * t;

export function BungaSvg({ sudut, lampu }: { sudut: number; lampu: boolean }) {
  const layu = sudut / 100;
  const warna = (asal: string) =>
    `color-mix(in oklab, ${WARNA.kering} ${Math.round(layu * 80)}%, ${asal})`;

  const tangkai = lengkungTangkai(sudut).map(({ y, z, arah }) => ({
    x: z * SKALA,
    y: -(TINGGI_SIKU + y) * SKALA,
    arah: (arah * 180) / Math.PI,
  }));
  const ujung = tangkai.at(-1)!;
  const ketiak = tangkai[RUAS_TEMPAT_DAUN];
  const daun = (sisi: 1 | -1) =>
    `M0 0Q${antara(30, 18, layu) * sisi} ${antara(-34, -4, layu)} ${antara(48, 26, layu) * sisi} ${antara(14, 52, layu)}`;
  const { tinggi, jariAtas, jariBawah } = UKURAN.pot;

  return (
    <svg
      viewBox="-160 -277 320 320"
      className="size-full"
      style={{ opacity: lampu ? 1 : 0.8 }}
      aria-hidden
    >
      <path d="M74 -290V-268" stroke={WARNA.tali} strokeWidth="2" />
      <circle cx="74" cy="-236" r="11" fill={WARNA.pot} />
      <path
        d="M38 -234C40 -258 60 -262 74 -270C88 -262 108 -258 110 -234Z"
        fill={WARNA.lampu}
      />
      <path
        d={`M0 ${-tinggi * SKALA}L${tangkai.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`}
        fill="none"
        stroke={WARNA.tangkai}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <g transform={`translate(${ketiak.x} ${ketiak.y})`}>
        <path
          d={daun(1) + daun(-1)}
          fill="none"
          stroke={WARNA.daun}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
      <g
        transform={`translate(${ujung.x} ${ujung.y}) rotate(${ujung.arah}) scale(1 ${antara(1, 0.6, layu)})`}
      >
        {HELAI.map((putar) => (
          <path
            key={putar}
            d={BENTUK}
            fill={warna(WARNA.kelopak)}
            transform={`rotate(${putar + 22.5})`}
          />
        ))}
        {HELAI.map((putar) => (
          <path
            key={putar}
            d={BENTUK}
            fill={warna(WARNA.pangkal)}
            transform={`rotate(${putar}) scale(0.78)`}
          />
        ))}
        <circle r="17" fill={WARNA.biji} />
      </g>
      <path
        d={`M${-jariAtas * SKALA} ${-tinggi * SKALA}H${jariAtas * SKALA}L${jariBawah * SKALA} 0H${-jariBawah * SKALA}Z`}
        fill={WARNA.pot}
      />
    </svg>
  );
}
