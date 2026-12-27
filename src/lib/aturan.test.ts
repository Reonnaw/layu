import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  type Gerak,
  LAMA_TAHAN,
  LAMA_TEGAK,
  TEGAK,
  TINGKAT,
  gerakBerikutnya,
} from "./aturan";

const MENIT = 60;
const layu = gerakBerikutnya(TEGAK, true, 30 * MENIT, 1);

function jalankan(gerak: Gerak, lampu: boolean, menit: number) {
  for (let i = 0; i < menit * 4; i++) {
    gerak = gerakBerikutnya(gerak, lampu, 0, 15);
  }
  return gerak;
}

test.each([
  [9.9, 0],
  [10, 30],
  [19.9, 30],
  [20, 60],
  [30, 100],
  [300, 100],
])("lampu nyala dan kosong %d menit: sudut %d", (menit, sudut) => {
  expect(gerakBerikutnya(TEGAK, true, menit * MENIT, 1).sudut).toBe(sudut);
});

test("lampu mati mengalahkan kamar kosong", () => {
  expect(gerakBerikutnya(TEGAK, false, 40 * MENIT, 1).sudut).toBe(0);
  expect(gerakBerikutnya(layu, false, 40 * MENIT, 60).sudut).toBeCloseTo(50);
});

test("orang kembali: tahan 5 menit, lalu tegak dalam 2 menit", () => {
  expect(jalankan(layu, true, 5).sudut).toBe(100);
  expect(jalankan(layu, true, 6).sudut).toBeCloseTo(50);
  expect(jalankan(layu, true, 7)).toEqual(TEGAK);
});

test("mematikan lampu membatalkan masa tahan", () => {
  const ditahan = jalankan(layu, true, 2);
  expect(jalankan(ditahan, false, 2)).toEqual(TEGAK);
});

test("kembali tegak tetap 2 menit dari sudut 30", () => {
  const sedikit = gerakBerikutnya(TEGAK, true, 10 * MENIT, 1);
  expect(jalankan(sedikit, false, 1).sudut).toBeCloseTo(15);
  expect(jalankan(sedikit, false, 2)).toEqual(TEGAK);
});

test("angka di kode ESP32 sama dengan web", () => {
  const kode = readFileSync("alat/layu/aturan.h", "utf8");
  const menit = (nama: string) =>
    Number(kode.match(new RegExp(`${nama} = (\\d+) \\* MENIT`))?.[1]) * MENIT;
  const tingkat = [...kode.matchAll(/\{(\d+) \* MENIT, (\d+)\}/g)].map(
    ([, kosong, sudut]) => ({
      kosong: Number(kosong) * MENIT,
      sudut: Number(sudut),
    }),
  );
  expect(menit("LAMA_TAHAN")).toBe(LAMA_TAHAN);
  expect(menit("LAMA_TEGAK")).toBe(LAMA_TEGAK);
  expect(tingkat).toEqual(TINGKAT);
});
