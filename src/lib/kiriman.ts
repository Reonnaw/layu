export type Bacaan = {
  waktu: number;
  lampu: boolean;
  cahaya: number;
  detik_kosong: number;
  sudut: number;
  // Hanya ada di tampilan langsung. Keduanya tidak disimpan di Supabase.
  pir?: boolean;
  radar?: boolean;
};

const MAKS_BACAAN = 200;
const WAKTU_TERAWAL = Date.parse("2026-01-01T00:00:00+07:00") / 1000;
const TOLERANSI_DETIK = 5 * 60;

// Batas atas cahaya dan detik_kosong mengikuti tipe smallint dan integer di Postgres.
const RENTANG = {
  cahaya: [0, 32_767],
  detik_kosong: [0, 2_147_483_647],
  sudut: [0, 100],
} as const;

const objek = (nilai: unknown): nilai is Record<string, unknown> =>
  typeof nilai === "object" && nilai !== null;

function cariMasalah(isi: unknown, sekarang: number) {
  if (!objek(isi)) return "harus berupa objek";
  const { waktu, lampu } = isi;
  if (typeof waktu !== "number" || !Number.isInteger(waktu)) {
    return "waktu harus bilangan bulat dalam detik Unix";
  }
  if (waktu < WAKTU_TERAWAL) return "waktu sebelum 1 Januari 2026";
  if (waktu > sekarang + TOLERANSI_DETIK) {
    return "waktu lebih dari 5 menit di masa depan";
  }
  if (typeof lampu !== "boolean") return "lampu harus true atau false";
  for (const kolom of ["pir", "radar"]) {
    if (isi[kolom] !== undefined && typeof isi[kolom] !== "boolean") {
      return `${kolom} harus true atau false`;
    }
  }
  for (const [kolom, [min, maks]] of Object.entries(RENTANG)) {
    const nilai = isi[kolom];
    if (
      typeof nilai !== "number" ||
      !Number.isInteger(nilai) ||
      nilai < min ||
      nilai > maks
    ) {
      return `${kolom} harus bilangan bulat ${min} sampai ${maks}`;
    }
  }
  return null;
}

export function periksaKiriman(
  isi: unknown,
  sekarang: number,
): { bacaan: Bacaan[] } | { pesan: string } {
  const daftar = objek(isi) ? isi.bacaan : undefined;
  if (
    !Array.isArray(daftar) ||
    daftar.length === 0 ||
    daftar.length > MAKS_BACAAN
  ) {
    return { pesan: `bacaan harus berisi 1 sampai ${MAKS_BACAAN} data` };
  }
  for (const [i, satu] of daftar.entries()) {
    const masalah = cariMasalah(satu, sekarang);
    if (masalah) return { pesan: `bacaan[${i}]: ${masalah}` };
  }
  return { bacaan: daftar };
}

// Siapa pun bisa mengirim ke broker publik, jadi isinya diperiksa sebelum ditampilkan.
export function bacaPesan(teks: string, sekarang: number): Bacaan | null {
  try {
    const hasil = periksaKiriman(JSON.parse(teks), sekarang);
    return "bacaan" in hasil ? (hasil.bacaan.at(-1) ?? null) : null;
  } catch {
    return null;
  }
}
