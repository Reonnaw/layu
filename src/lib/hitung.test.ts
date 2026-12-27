import { expect, test } from "vitest";
import { hitungMalam } from "./hitung";
import type { Bacaan } from "./kiriman";

const MENIT = 60;
const PUKUL_18 = Date.parse("2027-01-09T18:00:00+07:00") / 1000;
const PUKUL_23 = PUKUL_18 + 300 * MENIT;
const BESOK = PUKUL_18 + 24 * 60 * MENIT;

type Rentang = [dari: number, sampai: number];
type Kejadian = {
  pergi?: Rentang[];
  mati?: Rentang[];
  putus?: Rentang[];
  dari?: number;
  sampai?: number;
};

// Bacaan tiap 30 detik seperti alatnya. Semua angka dalam menit sejak pukul 18.00.
function rekam({
  pergi = [],
  mati = [],
  putus = [],
  dari = 0,
  sampai = 300,
}: Kejadian) {
  const di = (daftar: Rentang[], menit: number) =>
    daftar.find(([a, b]) => a <= menit && menit < b);
  const bacaan: Bacaan[] = [];
  for (let menit = dari; menit < sampai; menit += 0.5) {
    if (di(putus, menit)) continue;
    const sedangPergi = di(pergi, menit);
    bacaan.push({
      waktu: PUKUL_18 + menit * MENIT,
      lampu: !di(mati, menit),
      cahaya: 0,
      detik_kosong: sedangPergi ? (menit - sedangPergi[0]) * MENIT : 0,
      sudut: 0,
    });
  }
  return bacaan;
}

const hitung = (
  kejadian: Kejadian,
  jamTidur: number | null = PUKUL_23,
  sekarang = BESOK,
) =>
  hitungMalam({
    malam: "2027-01-09",
    fase: "diam",
    bacaan: rekam(kejadian),
    jamTidur,
    sekarang,
  });

test.each<[string, Kejadian, menit: number, keluar: number, menyala: number]>([
  ["pergi 25 menit, lampu menyala", { pergi: [[60, 85]] }, 25, 1, 1],
  ["pergi 9 menit tidak dihitung", { pergi: [[60, 69]] }, 0, 0, 0],
  ["lampu mati sejak pergi", { pergi: [[60, 90]], mati: [[60, 90]] }, 0, 1, 0],
  [
    "lampu dimatikan pada menit ke-5",
    { pergi: [[60, 90]], mati: [[65, 90]] },
    5,
    1,
    0,
  ],
  [
    "lampu dimatikan pada menit ke-15",
    { pergi: [[60, 90]], mati: [[75, 90]] },
    15,
    1,
    1,
  ],
  [
    "dua kali pergi",
    {
      pergi: [
        [60, 80],
        [100, 130],
      ],
    },
    50,
    2,
    2,
  ],
  [
    "pergi sejak sebelum pukul 18.00",
    { dari: -60, pergi: [[-30, 20]] },
    20,
    1,
    1,
  ],
])("%s", (_, kejadian, menit, keluar, menyala) => {
  const hasil = hitung(kejadian);
  expect(hasil.menitTerbuang).toBe(menit);
  expect(hasil.kaliKeluar).toBe(keluar);
  expect(hasil.keluarLampuMenyala).toBe(menyala);
});

test("data yang putus tidak dihitung setelah 2 menit", () => {
  const hasil = hitung({ pergi: [[60, 105]], putus: [[70, 90]] });
  expect(hasil.kaliKeluar).toBe(1);
  expect(hasil.menitTerbuang).toBe(27);
  expect(hasil.potongan.map(({ keadaan }) => keadaan)).toEqual([
    "ada_orang",
    "kosong",
    "tanpa_data",
    "kosong",
    "ada_orang",
  ]);
});

test("tidak ada data berbeda dengan nol menit", () => {
  expect(hitung({ sampai: 0 }).menitTerbuang).toBeNull();
  expect(hitung({}).menitTerbuang).toBe(0);
});

test("rentang yang masih berjalan pada jam tidur dibuang", () => {
  const tidur = PUKUL_18 + 200 * MENIT;
  const hasil = hitung(
    {
      pergi: [
        [60, 80],
        [180, 300],
      ],
    },
    tidur,
  );
  expect(hasil).toMatchObject({ menitTerbuang: 20, kaliKeluar: 1 });
  expect(hasil.potongan.at(-1)?.selesai).toBe(tidur);
});

test("malam yang masih berjalan menghitung kepergian sampai sekarang", () => {
  const kini = PUKUL_18 + 90 * MENIT;
  const pergi: Rentang[] = [[60, 300]];
  expect(hitung({ pergi, sampai: 90.5 }, null, kini)).toMatchObject({
    menitTerbuang: 30,
    kaliKeluar: 1,
    jamTidurTercatat: false,
  });
  // Baru 9 menit, jadi belum dianggap pergi walaupun bacaannya berlaku 2 menit.
  expect(
    hitung({ pergi, sampai: 69.5 }, null, PUKUL_18 + 69 * MENIT),
  ).toMatchObject({ menitTerbuang: 0, kaliKeluar: 0 });
});

test("potongan menutup seluruh malam tanpa celah", () => {
  const { potongan } = hitung({
    pergi: [[33, 71]],
    mati: [[50, 64]],
    putus: [[120, 140]],
  });
  expect(potongan[0].mulai).toBe(PUKUL_18);
  expect(potongan.at(-1)?.selesai).toBe(PUKUL_23);
  for (const [i, satu] of potongan.slice(1).entries()) {
    expect(satu.mulai).toBe(potongan[i].selesai);
  }
});
