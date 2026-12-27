#pragma once

// Angka di sini harus sama dengan src/lib/aturan.ts. Semua lama waktu dalam detik.
const float MENIT = 60;
const float LAMA_TAHAN = 5 * MENIT;
const float LAMA_TEGAK = 2 * MENIT;

struct Tingkat {
  float kosong;
  float sudut;
};
const Tingkat TINGKAT[] = {
  {30 * MENIT, 100},
  {20 * MENIT, 60},
  {10 * MENIT, 30},
};

struct Gerak {
  float sudut;
  float sisaTahan;
  float laju;  // derajat per detik selama kembali tegak, 0 jika tidak sedang kembali
};

inline Gerak gerakBerikutnya(Gerak g, bool lampu, float detikKosong, float selang) {
  if (lampu) {
    for (const Tingkat& t : TINGKAT) {
      if (detikKosong >= t.kosong) return {t.sudut, LAMA_TAHAN, 0};
    }
    if (g.sisaTahan > 0) {
      g.sisaTahan = g.sisaTahan > selang ? g.sisaTahan - selang : 0;
      return g;
    }
  }
  const float laju = g.laju > 0 ? g.laju : g.sudut / LAMA_TEGAK;
  const float sudut = g.sudut - laju * selang;
  if (sudut > 0) return {sudut, 0, laju};
  return {0, 0, 0};
}
