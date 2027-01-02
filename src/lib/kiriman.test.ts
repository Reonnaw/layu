import { expect, test } from "vitest";
import { bacaPesan, periksaKiriman } from "./kiriman";
import { kunciCocok } from "./kunci";

const SEKARANG = Date.parse("2026-12-26T21:14:00+07:00") / 1000;
const contoh = {
  waktu: SEKARANG,
  lampu: true,
  cahaya: 2150,
  detik_kosong: 1260,
  sudut: 60,
};
const kirim = (ubahan: object) =>
  periksaKiriman({ bacaan: [{ ...contoh, ...ubahan }] }, SEKARANG);

test("kiriman yang benar diterima", () => {
  expect(kirim({})).toEqual({ bacaan: [contoh] });
  const lengkap = { ...contoh, pir: false, radar: true };
  expect(kirim(lengkap)).toEqual({ bacaan: [lengkap] });
});

test.each([
  ["waktu", { waktu: Date.parse("2025-12-31T23:59:59+07:00") / 1000 }],
  ["waktu", { waktu: SEKARANG + 301 }],
  ["waktu", { waktu: "1799420400" }],
  ["lampu", { lampu: 1 }],
  ["pir", { pir: 1 }],
  ["radar", { radar: "ada" }],
  ["cahaya", { cahaya: 40_000 }],
  ["detik_kosong", { detik_kosong: -1 }],
  ["sudut", { sudut: 101 }],
  ["sudut", { sudut: undefined }],
])("pesan menyebut kolom %s untuk %o", (kolom, ubahan) => {
  expect(kirim(ubahan)).toEqual({ pesan: expect.stringContaining(kolom) });
});

test("jumlah bacaan dibatasi 1 sampai 200", () => {
  const isi = (n: number) => ({ bacaan: Array(n).fill(contoh) });
  expect(periksaKiriman(isi(200), SEKARANG)).toHaveProperty("bacaan");
  expect(periksaKiriman(isi(201), SEKARANG)).toHaveProperty("pesan");
  expect(periksaKiriman(isi(0), SEKARANG)).toHaveProperty("pesan");
  expect(periksaKiriman(null, SEKARANG)).toHaveProperty("pesan");
});

test("pesan dari broker publik yang rusak atau palsu diabaikan", () => {
  const pesan = (ubahan: object) =>
    bacaPesan(
      JSON.stringify({ bacaan: [{ ...contoh, ...ubahan }] }),
      SEKARANG,
    );
  expect(pesan({})).toEqual(contoh);
  expect(pesan({ sudut: 999 })).toBeNull();
  expect(bacaPesan("bukan json", SEKARANG)).toBeNull();
});

test("kunci yang belum diisi menolak semua masukan", () => {
  expect(kunciCocok("rahasia", "rahasia")).toBe(true);
  expect(kunciCocok("salah", "rahasia")).toBe(false);
  expect(kunciCocok("", "")).toBe(false);
  expect(kunciCocok("undefined", undefined)).toBe(false);
});
