import type { Keadaan, Potongan } from "./jenis";

export const LAMA_JENDELA = 5 * 60;
const JENDELA_PER_LANTAI = 12;

// null berarti waktunya belum sampai.
export type Lantai = { mulai: number; jendela: (Keadaan | null)[] };

function terlama(potongan: Potongan[], mulai: number): Keadaan | null {
  const lama = new Map<Keadaan, number>();
  for (const satu of potongan) {
    const irisan =
      Math.min(satu.selesai, mulai + LAMA_JENDELA) -
      Math.max(satu.mulai, mulai);
    if (irisan > 0) {
      lama.set(satu.keadaan, (lama.get(satu.keadaan) ?? 0) + irisan);
    }
  }
  const urut = [...lama].sort(([, a], [, b]) => b - a);
  return urut[0]?.[0] ?? null;
}

// Satu lantai adalah satu jam, dan tiap jendela memakai keadaan yang paling lama di dalamnya.
export function susunLantai(potongan: Potongan[]): Lantai[] {
  const mulai = potongan[0].mulai;
  const lamaLantai = JENDELA_PER_LANTAI * LAMA_JENDELA;
  const banyak = Math.ceil((potongan.at(-1)!.selesai - mulai) / lamaLantai);
  return Array.from({ length: banyak }, (_, l) => {
    const mulaiLantai = mulai + l * lamaLantai;
    return {
      mulai: mulaiLantai,
      jendela: Array.from({ length: JENDELA_PER_LANTAI }, (_, j) =>
        terlama(potongan, mulaiLantai + j * LAMA_JENDELA),
      ),
    };
  });
}
