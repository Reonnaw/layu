import { KOSONG_SETELAH } from "./aturan";
import type { Fase, Keadaan, MalamIni, Potongan } from "./jenis";
import type { Bacaan } from "./kiriman";

const LAMA_BERLAKU = 2 * 60;
const LAMA_MALAM = 5 * 60 * 60;
// waktu dan detik_kosong dibulatkan, jadi deteksi yang sama bisa bergeser sedikit.
const SELISIH_BULAT = 2;

type Rentang = { mulai: number; selesai: number; lama: number };

// Kepergian dimulai dari deteksi terakhir, bukan dari saat kamar dianggap kosong.
function cariKepergian(bacaan: Bacaan[]) {
  const semua: Rentang[] = [];
  for (const { waktu, detik_kosong } of bacaan) {
    const deteksi = waktu - detik_kosong;
    let rentang = semua.at(-1);
    if (!rentang || deteksi - rentang.mulai > SELISIH_BULAT) {
      if (rentang && deteksi < rentang.selesai) {
        rentang.selesai = deteksi;
        rentang.lama = deteksi - rentang.mulai;
      }
      rentang = { mulai: deteksi, selesai: 0, lama: 0 };
      semua.push(rentang);
    }
    rentang.selesai = waktu + LAMA_BERLAKU;
    rentang.lama = waktu - rentang.mulai;
  }
  return semua.filter(({ lama }) => lama >= KOSONG_SETELAH);
}

type Masukan = {
  malam: string;
  fase: Fase | null;
  // Harus urut menurut waktu.
  bacaan: Bacaan[];
  jamTidur: number | null;
  sekarang: number;
};

export function hitungMalam({
  malam,
  fase,
  bacaan,
  jamTidur,
  sekarang,
}: Masukan): MalamIni {
  const mulai = Date.parse(`${malam}T18:00:00+07:00`) / 1000;
  const batas = jamTidur ?? mulai + LAMA_MALAM;
  const selesai = Math.min(batas, sekarang);

  // Yang masih berjalan pada jam tidur dibuang, karena penghuninya tidur di kamar.
  const kepergian = cariKepergian(bacaan).filter(
    (satu) =>
      satu.selesai > mulai &&
      satu.mulai < selesai &&
      (sekarang < batas || satu.selesai <= batas),
  );

  const potongan: Potongan[] = [];
  function tambah(dari: number, sampai: number, keadaan: Keadaan) {
    const awal = Math.max(dari, mulai);
    const akhir = Math.min(sampai, selesai);
    if (akhir <= awal) return;
    const terakhir = potongan.at(-1);
    if (terakhir?.keadaan === keadaan) terakhir.selesai = akhir;
    else potongan.push({ mulai: awal, selesai: akhir, keadaan });
  }

  let tercatat = mulai;
  for (const [i, { waktu, lampu }] of bacaan.entries()) {
    const habis = Math.min(
      waktu + LAMA_BERLAKU,
      bacaan[i + 1]?.waktu ?? Infinity,
    );
    tambah(tercatat, waktu, "tanpa_data");
    // Orang bisa pergi atau kembali di antara dua bacaan.
    const titik = [
      waktu,
      ...kepergian
        .flatMap((satu) => [satu.mulai, satu.selesai])
        .filter((saat) => saat > waktu && saat < habis),
      habis,
    ];
    for (const [j, dari] of titik.slice(0, -1).entries()) {
      const kosong = kepergian.some(
        (satu) => satu.mulai <= dari && dari < satu.selesai,
      );
      const menyala = kosong ? "kosong" : "ada_orang";
      tambah(dari, titik[j + 1], lampu ? menyala : "mati");
    }
    tercatat = habis;
  }
  tambah(tercatat, selesai, "tanpa_data");

  const detikTerbuang = potongan
    .filter(({ keadaan }) => keadaan === "kosong")
    .reduce((jumlah, satu) => jumlah + satu.selesai - satu.mulai, 0);
  const menyalaPada = (saat: number) =>
    potongan.some(
      (satu) =>
        satu.keadaan === "kosong" && satu.mulai <= saat && saat < satu.selesai,
    );

  return {
    malam,
    fase,
    menitTerbuang: potongan.some(({ keadaan }) => keadaan !== "tanpa_data")
      ? Math.round(detikTerbuang / 60)
      : null,
    kaliKeluar: kepergian.length,
    keluarLampuMenyala: kepergian.filter((satu) =>
      menyalaPada(Math.max(satu.mulai + KOSONG_SETELAH, mulai)),
    ).length,
    jamTidurTercatat: jamTidur !== null,
    potongan,
  };
}
