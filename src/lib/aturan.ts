const MENIT = 60;

// Angka di sini harus sama dengan kode ESP32. Semua lama waktu dalam detik.
export const KOSONG_SETELAH = 10 * MENIT;
export const LAMA_TAHAN = 5 * MENIT;
export const LAMA_TEGAK = 2 * MENIT;
export const TINGKAT = [
  { kosong: 30 * MENIT, sudut: 100 },
  { kosong: 20 * MENIT, sudut: 60 },
  { kosong: KOSONG_SETELAH, sudut: 30 },
];

export type Gerak = {
  sudut: number;
  sisaTahan: number;
  // Derajat per detik selama kembali tegak, 0 jika tidak sedang kembali.
  laju: number;
};

export const TEGAK: Gerak = { sudut: 0, sisaTahan: 0, laju: 0 };

export function gerakBerikutnya(
  gerak: Gerak,
  lampu: boolean,
  detikKosong: number,
  selang: number,
): Gerak {
  const tingkat = TINGKAT.find(({ kosong }) => detikKosong >= kosong);
  if (lampu && tingkat) {
    return { sudut: tingkat.sudut, sisaTahan: LAMA_TAHAN, laju: 0 };
  }
  if (lampu && gerak.sisaTahan > 0) {
    return { ...gerak, sisaTahan: Math.max(0, gerak.sisaTahan - selang) };
  }
  const laju = gerak.laju || gerak.sudut / LAMA_TEGAK;
  const sudut = gerak.sudut - laju * selang;
  return sudut > 0 ? { sudut, sisaTahan: 0, laju } : TEGAK;
}
