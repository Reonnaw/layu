import { UKURAN } from "./ukuran";

export const RUAS_TANGKAI = 28;
// Daun tumbuh satu sentimeter di atas ujung lengan.
export const RUAS_TEMPAT_DAUN = 12;
const SUDUT_PENUH = 100;
// Lengannya kaku dan hanya rebah sebagian, sisanya lentur di kawat tangkai.
const BAGIAN_LENGAN = 0.45;
// Saat layu penuh, leher bunga terkulai lebih jauh daripada sudut servonya.
const KULAI_LEHER = 48;

const { lengan, tangkai } = UKURAN;
const JEPIT = lengan.jepit / tangkai.panjang;

export type Titik = { y: number; z: number; arah: number };

const landai = (x: number, dari: number, sampai: number) => {
  const t = Math.min(1, Math.max(0, (x - dari) / (sampai - dari)));
  return t * t * (3 - 2 * t);
};

// Dihitung dari poros lengan. Kawat yang dijepit searah dengan lengannya, lalu melentur
// bertahap sampai leher. Tanpa three, karena gambar pengganti SVG memakainya juga.
export function lengkungTangkai(sudut: number): Titik[] {
  const layu = sudut / SUDUT_PENUH;
  const rebah = sudut * BAGIAN_LENGAN;
  const kulai = KULAI_LEHER * layu * Math.abs(layu);
  const arahDi = (s: number) =>
    ((rebah +
      (sudut - rebah) * landai(s, JEPIT, 0.95) +
      kulai * landai(s, 0.5, 1)) *
      Math.PI) /
    180;

  const ruas = tangkai.panjang / RUAS_TANGKAI;
  const pangkal = lengan.panjang - lengan.jepit;
  const awal = arahDi(0);
  const titik: Titik[] = [
    { y: Math.cos(awal) * pangkal, z: Math.sin(awal) * pangkal, arah: awal },
  ];
  for (let i = 1; i <= RUAS_TANGKAI; i++) {
    const { y, z } = titik[i - 1];
    const tengah = arahDi((i - 0.5) / RUAS_TANGKAI);
    titik.push({
      y: y + Math.cos(tengah) * ruas,
      z: z + Math.sin(tengah) * ruas,
      arah: arahDi(i / RUAS_TANGKAI),
    });
  }
  return titik;
}
