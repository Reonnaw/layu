import { WARNA } from "./ukuran";

const HELAI = Array.from({ length: 12 }, (_, i) => i * 30);

// Lingkar kawat yang bersusun di dalam satu helai, dari yang terluar.
const lingkar = (ujung: number, lebar: number) =>
  `M0 -10C${lebar} -24 ${lebar} ${-ujung * 0.74} 0 ${-ujung}C${-lebar} ${-ujung * 0.74} ${-lebar} -24 0 -10`;
const SUSUN = [lingkar(48, 12), lingkar(42.5, 7), lingkar(36, 2)].join("");

const gulungan = Array.from({ length: 101 }, (_, i) => {
  const putar = (i / 100) * 5 * Math.PI * 2;
  const jari = (i / 100) * 15;
  return `${(Math.cos(putar) * jari).toFixed(2)} ${(Math.sin(putar) * jari).toFixed(2)}`;
}).join("L");

type Props = { kelopak?: string; pangkal?: string };

// Kepala bunga kawat dari depan, berjari-jari 50 satuan.
export function KepalaKawat({
  kelopak = WARNA.kelopak,
  pangkal = WARNA.pangkal,
}: Props) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[15, 0].map((geser) =>
        HELAI.map((putar) => (
          <g
            key={putar + geser}
            transform={`rotate(${putar + geser}) scale(${geser ? 1 : 0.94})`}
          >
            <path d={SUSUN} stroke={pangkal} strokeWidth="3.9" />
            <path d={SUSUN} stroke={kelopak} strokeWidth="2.5" />
          </g>
        )),
      )}
      <circle r="17" fill={WARNA.biji} />
      <path d={`M${gulungan}`} stroke={WARNA.pangkalTua} strokeWidth="0.8" />
    </g>
  );
}
