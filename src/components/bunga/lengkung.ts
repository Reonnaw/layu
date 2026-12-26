import { UKURAN } from "./ukuran";

export const RUAS_TANGKAI = 28;
// Daun tumbuh tepat di bawah tepi kepala.
export const RUAS_TEMPAT_DAUN = 13;
const SUDUT_PENUH = 100;
// Saat layu penuh, leher bunga terkulai lebih jauh daripada sudut servonya.
const KULAI_LEHER = 48;

export type Titik = { y: number; z: number; arah: number };

const landai = (x: number, dari: number, sampai: number) => {
  const t = Math.min(1, Math.max(0, (x - dari) / (sampai - dari)));
  return t * t * (3 - 2 * t);
};

// Tangkai melentur di sepanjang badannya: pangkalnya tetap tegak, lehernya paling lemas.
// Tanpa three, karena gambar pengganti SVG memakainya juga.
export function lengkungTangkai(sudut: number): Titik[] {
  const layu = sudut / SUDUT_PENUH;
  const kulai = KULAI_LEHER * layu * Math.abs(layu);
  const arahDi = (s: number) =>
    ((sudut * landai(s, 0, 0.85) + kulai * landai(s, 0.5, 1)) * Math.PI) / 180;

  const ruas = UKURAN.tangkai.panjang / RUAS_TANGKAI;
  const titik: Titik[] = [{ y: 0, z: 0, arah: 0 }];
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
