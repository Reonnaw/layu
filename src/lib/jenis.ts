import type { Bacaan } from "./kiriman";

export const DAFTAR_KAMAR = ["A", "B", "C"] as const;
export type Kamar = (typeof DAFTAR_KAMAR)[number];

export type Fase = "diam" | "aktif";
export type Keadaan = "ada_orang" | "kosong" | "mati" | "tanpa_data";

// Semua waktu dalam detik Unix, dan malam ditulis YYYY-MM-DD.
export type Potongan = { mulai: number; selesai: number; keadaan: Keadaan };

export type RingkasanMalam = {
  malam: string;
  fase: Fase | null;
  // null berarti tidak ada data, berbeda dengan 0 menit.
  menitTerbuang: number | null;
  kaliKeluar: number;
  keluarLampuMenyala: number;
  jamTidurTercatat: boolean;
};

export type MalamIni = RingkasanMalam & { potongan: Potongan[] };

export type Status = {
  sekarang: number;
  bacaan: Bacaan | null;
  periode: { kamar: string; fase: Fase } | null;
  malamIni: MalamIni | null;
};
