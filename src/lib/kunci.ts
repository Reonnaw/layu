import { createHash, timingSafeEqual } from "node:crypto";

const sidik = (teks: string) => createHash("sha256").update(teks).digest();

// Variabel yang lupa diisi harus menolak semua orang, bukan cocok dengan kunci kosong.
export function kunciCocok(
  masukan: string | null,
  rahasia: string | undefined,
) {
  if (!masukan || !rahasia) return false;
  return timingSafeEqual(sidik(masukan), sidik(rahasia));
}
