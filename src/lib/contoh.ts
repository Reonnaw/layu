import type { Kamar, Keadaan, MalamIni, RingkasanMalam } from "./jenis";

const PUKUL_18 = Date.parse("2027-01-11T18:00:00+07:00") / 1000;

const URUTAN: [sampaiMenit: number, keadaan: Keadaan][] = [
  [35, "ada_orang"],
  [52, "kosong"],
  [95, "ada_orang"],
  [120, "mati"],
  [150, "ada_orang"],
  [162, "kosong"],
  [185, "ada_orang"],
  [205, "tanpa_data"],
  [230, "ada_orang"],
  [250, "mati"],
  [262, "ada_orang"],
  [275, "kosong"],
];

export const MALAM_CONTOH: MalamIni = {
  malam: "2027-01-11",
  fase: "aktif",
  menitTerbuang: 42,
  kaliKeluar: 5,
  keluarLampuMenyala: 3,
  jamTidurTercatat: true,
  potongan: URUTAN.map(([sampai, keadaan], i) => ({
    mulai: PUKUL_18 + (URUTAN[i - 1]?.[0] ?? 0) * 60,
    selesai: PUKUL_18 + sampai * 60,
    keadaan,
  })),
};

// Empat malam fase diam lalu empat malam fase aktif: menit terbuang, kali keluar,
// keluar dengan lampu menyala. Rata-rata kedua fase sengaja dibuat hampir sama.
type Malam = [menit: number, keluar: number, menyala: number] | null;
const ANGKA: Record<Kamar, Malam[]> = {
  A: [
    [42, 5, 3],
    [18, 3, 1],
    null,
    [35, 4, 2],
    [31, 4, 2],
    [44, 6, 3],
    [0, 2, 0],
    [52, 5, 4],
  ],
  B: [
    [15, 2, 1],
    [38, 4, 3],
    [27, 3, 2],
    [22, 5, 2],
    [29, 4, 2],
    [12, 3, 1],
    null,
    [37, 4, 3],
  ],
  C: [
    [51, 6, 4],
    null,
    [8, 1, 1],
    [33, 4, 2],
    [24, 3, 2],
    [47, 5, 3],
    [19, 4, 1],
    [35, 3, 3],
  ],
};

export const riwayatContoh = (kamar: Kamar): RingkasanMalam[] =>
  ANGKA[kamar].map((angka, i) => ({
    malam: `2027-01-${String(i + 4).padStart(2, "0")}`,
    fase: i < 4 ? "diam" : "aktif",
    menitTerbuang: angka?.[0] ?? null,
    kaliKeluar: angka?.[1] ?? 0,
    keluarLampuMenyala: angka?.[2] ?? 0,
    jamTidurTercatat: true,
  }));
