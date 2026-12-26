import { expect, test } from "vitest";
import { kalimatAlat, kalimatKamar } from "./kalimat";

const waktu = Date.parse("2027-01-04T21:14:00+07:00") / 1000;
const bacaan = {
  waktu,
  lampu: true,
  cahaya: 2150,
  detik_kosong: 1380,
  sudut: 60,
};
const status = { sekarang: waktu, bacaan, periode: null, malamIni: null };

test.each([
  [false, 1380, "Lampu mati."],
  [true, 59, "Lampu menyala, ada orang."],
  [true, 599, "Lampu menyala, gerakan terakhir 9 menit lalu."],
  [true, 600, "Lampu menyala, kamar kosong 10 menit."],
])("lampu %s, kosong %d detik: %s", (lampu, detik, kalimat) => {
  expect(kalimatKamar(lampu, detik)).toBe(kalimat);
});

test("alat dianggap terputus setelah lebih dari 3 menit, dalam WIB", () => {
  expect(kalimatAlat({ ...status, sekarang: waktu + 180 }).utama).toBe(
    "Lampu menyala, kamar kosong 23 menit.",
  );
  expect(kalimatAlat({ ...status, sekarang: waktu + 181 }).utama).toBe(
    "Alat tidak terhubung sejak 21.14 WIB.",
  );
});
