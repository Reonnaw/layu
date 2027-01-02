import { KOSONG_SETELAH } from "./aturan";
import type { Status } from "./jenis";
import type { Bacaan } from "./kiriman";
import { tulisJam } from "./waktu";

const TERPUTUS_SETELAH = 3 * 60;

export const terputus = (bacaan: Bacaan, sekarang: number) =>
  sekarang - bacaan.waktu > TERPUTUS_SETELAH;

export function kalimatKamar(lampu: boolean, detikKosong: number) {
  if (!lampu) return "Lampu mati.";
  const menit = Math.floor(detikKosong / 60);
  if (menit < 1) return "Lampu menyala, ada orang.";
  if (detikKosong < KOSONG_SETELAH) {
    return `Lampu menyala, gerakan terakhir ${menit} menit lalu.`;
  }
  return `Lampu menyala, kamar kosong ${menit} menit.`;
}

export function kalimatSudut(sudut: number) {
  const bulat = Math.round(sudut);
  return bulat === 0 ? "Bunga tegak." : `Bunga menunduk ${bulat} derajat.`;
}

export function kalimatAlat({ bacaan, periode, sekarang }: Status) {
  if (!bacaan) {
    return {
      utama: "Belum ada data dari alat.",
      rincian: ["Nyalakan alat dan pastikan terhubung ke WiFi."],
    };
  }
  const jam = tulisJam(bacaan.waktu);
  if (terputus(bacaan, sekarang)) {
    return {
      utama: `Alat tidak terhubung sejak ${jam} WIB.`,
      rincian: ["Cek WiFi dan charger alat.", kalimatSudut(bacaan.sudut)],
    };
  }
  const rincian = [kalimatSudut(bacaan.sudut), `Data terakhir ${jam} WIB.`];
  if (periode?.fase === "diam") {
    rincian.push("Fase diam, bunga sengaja tidak bergerak.");
  }
  return { utama: kalimatKamar(bacaan.lampu, bacaan.detik_kosong), rincian };
}
