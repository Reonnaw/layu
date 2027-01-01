import { describe, expect, it } from "vitest";
import type { Keadaan } from "./jenis";
import { MALAM_CONTOH } from "./contoh";
import { menitKosong, susunLantai } from "./jendela";

const MENIT = 60;
const potong = (dari: number, sampai: number, keadaan: Keadaan) => ({
  mulai: dari * MENIT,
  selesai: sampai * MENIT,
  keadaan,
});

describe("menitKosong", () => {
  it("hanya menghitung kamar kosong yang sudah lewat", () => {
    const malam = [
      potong(0, 10, "kosong"),
      potong(10, 20, "ada_orang"),
      potong(20, 40, "kosong"),
    ];
    expect([0, 5, 15, 25, 99].map((t) => menitKosong(malam, t * MENIT))).toEqual(
      [0, 5, 10, 15, 30],
    );
  });

  it("berakhir di angka yang sama dengan ringkasan malam contoh", () => {
    const { potongan, menitTerbuang } = MALAM_CONTOH;
    expect(menitKosong(potongan, Infinity)).toBe(menitTerbuang);
  });
});

describe("susunLantai", () => {
  it("membuat satu lantai per jam dan mengosongkan jendela yang belum terjadi", () => {
    const lantai = susunLantai([potong(0, 70, "ada_orang")]);
    expect(lantai).toHaveLength(2);
    expect(lantai[0].jendela).toEqual(Array(12).fill("ada_orang"));
    expect(lantai[1].mulai).toBe(60 * MENIT);
    expect(lantai[1].jendela.slice(0, 3)).toEqual([
      "ada_orang",
      "ada_orang",
      null,
    ]);
  });

  it("memilih keadaan yang paling lama di dalam satu jendela", () => {
    const [{ jendela }] = susunLantai([
      potong(0, 7, "ada_orang"),
      potong(7, 13, "kosong"),
      potong(13, 60, "mati"),
    ]);
    expect(jendela.slice(0, 4)).toEqual([
      "ada_orang",
      "kosong",
      "kosong",
      "mati",
    ]);
  });

  it("tidak menambah lantai saat malam berakhir tepat di pergantian jam", () => {
    expect(susunLantai([potong(0, 120, "mati")])).toHaveLength(2);
  });
});
