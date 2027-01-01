import { KepalaKawat } from "./kepala-kawat";
import { lengkungTangkai, RUAS_TEMPAT_DAUN } from "./lengkung";
import { TINGGI_SIKU, TINGGI_TUTUP, UKURAN, WARNA } from "./ukuran";

// Sepuluh satuan gambar per sentimeter, dengan bingkai yang sama dengan kamera adegan 3D.
const SKALA = 10;

const antara = (segar: number, layu: number, t: number) =>
  segar + (layu - segar) * t;

export function BungaSvg({ sudut, lampu }: { sudut: number; lampu: boolean }) {
  const layu = sudut / 100;
  const warna = (asal: string) =>
    `color-mix(in oklab, ${WARNA.kering} ${Math.round(layu * 80)}%, ${asal})`;

  const titik = lengkungTangkai(sudut);
  const tangkai = titik.map(({ y, z, arah }) => ({
    x: z * SKALA,
    y: -(TINGGI_SIKU + y) * SKALA,
    arah: (arah * 180) / Math.PI,
  }));
  const ujung = tangkai.at(-1)!;
  const ketiak = tangkai[RUAS_TEMPAT_DAUN];
  const daun = (sisi: 1 | -1) => {
    const x = antara(33, 14, layu) * sisi;
    const y = antara(6, 34, layu);
    return `M0 0Q${x * 0.45} ${y - antara(28, 30, layu)} ${x} ${y}Q${x * 0.5} ${y - antara(12, 14, layu)} 0 0`;
  };
  const { tinggi, jariAtas, jariBawah, bibir } = UKURAN.pot;
  const atas = jariAtas * SKALA;
  const bawah = jariBawah * SKALA;
  const batasBibir = -(tinggi - bibir) * SKALA;

  return (
    <svg
      viewBox="-160 -290 320 320"
      className="absolute left-(--pusat) h-full -translate-x-1/2 overflow-visible"
      style={{ opacity: lampu ? 1 : 0.8 }}
      aria-hidden
    >
      <path d="M-75 -290V-276" stroke={WARNA.tali} strokeWidth="2" />
      <circle cx="-75" cy="-242" r="11" fill={WARNA.pot} />
      <path
        d="M-111 -240C-109 -264 -89 -268 -75 -276C-61 -268 -41 -264 -39 -240Z"
        fill={WARNA.lampu}
      />
      <path
        d="M-64 -62C-120 -62 -100 -2 -150 0S-400 6 -1200 20"
        fill="none"
        stroke={WARNA.kabel}
        strokeWidth="3.4"
      />
      <ellipse
        cy={-TINGGI_TUTUP * SKALA}
        rx={atas - 3}
        ry="10"
        fill={WARNA.tutup}
      />
      <path
        d={`M0 ${-TINGGI_TUTUP * SKALA}V${-(TINGGI_SIKU + UKURAN.lengan.panjang) * SKALA}`}
        transform={`rotate(${tangkai[0].arah} 0 ${-TINGGI_SIKU * SKALA})`}
        stroke={WARNA.lengan}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={`M${tangkai.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`}
        fill="none"
        stroke={WARNA.tangkai}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path
        d={daun(1) + daun(-1)}
        transform={`translate(${ketiak.x} ${ketiak.y})`}
        fill="none"
        stroke={WARNA.daun}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g
        transform={`translate(${ujung.x} ${ujung.y}) rotate(${ujung.arah}) scale(1 ${antara(1, 0.6, layu)})`}
      >
        <KepalaKawat
          kelopak={warna(WARNA.kelopak)}
          pangkal={warna(WARNA.pangkal)}
        />
      </g>
      <path
        d={`M${-atas + 4} ${batasBibir}H${atas - 4}L${bawah} 0H${-bawah}Z`}
        fill={WARNA.halaman}
      />
      <path
        d={`M${-atas} ${-TINGGI_TUTUP * SKALA}A${atas} 12 0 0 0 ${atas} ${-TINGGI_TUTUP * SKALA}L${atas - 2} ${batasBibir}A${atas} 12 0 0 1 ${-atas + 2} ${batasBibir}Z`}
        fill={WARNA.pot}
      />
      <circle
        cx="28"
        cy={-UKURAN.pir.tinggi * SKALA}
        r={UKURAN.pir.jari * SKALA}
        fill={WARNA.pir}
      />
    </svg>
  );
}
