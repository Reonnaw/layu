import type { Keadaan, MalamIni, Potongan } from "@/lib/jenis";
import { useMuncul } from "@/lib/use-muncul";
import { tulisJam } from "@/lib/waktu";

const KETERANGAN: Record<Keadaan, { teks: string; pola: string }> = {
  ada_orang: { teks: "Menyala, ada orang", pola: "pola-ada_orang" },
  kosong: { teks: "Menyala, kamar kosong", pola: "pola-kosong" },
  mati: { teks: "Lampu mati", pola: "pola-mati" },
  tanpa_data: { teks: "Tidak ada data", pola: "pola-tanpa_data" },
};

const JAM = 3600;

// Malam tergambar dari pukul 18.00 ke kanan, searah jalannya waktu.
const SAPU: Keyframe[] = [
  { clipPath: "inset(-1rem 100% -1rem 0)" },
  { clipPath: "inset(-1rem 0 -1rem 0)" },
];

function jamBulat(mulai: number, selesai: number) {
  const banyak = Math.floor((selesai - mulai) / JAM);
  const semua = Array.from({ length: banyak + 1 }, (_, i) => mulai + i * JAM);
  // Label yang terlalu dekat dengan ujung kanan menabrak tulisan "sekarang".
  return semua.filter((jam) => (selesai - jam) / (selesai - mulai) > 0.2);
}

const uraian = ({ mulai, selesai, keadaan }: Potongan) =>
  `${tulisJam(mulai)} sampai ${tulisJam(selesai)}, ${KETERANGAN[keadaan].teks.toLowerCase()}`;

export function GarisWaktu({ potongan }: Pick<MalamIni, "potongan">) {
  const ref = useMuncul<HTMLDivElement>(SAPU, 1800);
  const mulai = potongan[0].mulai;
  const selesai = potongan[potongan.length - 1].selesai;
  const persen = (detik: number) => `${(detik / (selesai - mulai)) * 100}%`;
  return (
    <div className="mt-8">
      <div ref={ref}>
        <ol
          aria-label="Garis waktu malam ini"
          className="flex h-20 border-2 border-biji sm:h-24"
        >
          {potongan.map((satu) => (
            <li
              key={satu.mulai}
              title={uraian(satu)}
              style={{ width: persen(satu.selesai - satu.mulai) }}
              className={`${KETERANGAN[satu.keadaan].pola} border-biji transition-transform duration-300 ease-lembut not-first:border-l-2 hover:scale-y-110`}
            >
              <span className="sr-only">{uraian(satu)}</span>
            </li>
          ))}
        </ol>
        <div aria-hidden className="relative mt-2 h-lh text-sm font-medium">
          {jamBulat(mulai, selesai).map((jam) => (
            <span
              key={jam}
              className="absolute not-first:-translate-x-1/2"
              style={{ left: persen(jam - mulai) }}
            >
              {tulisJam(jam)}
            </span>
          ))}
          <span className="absolute right-0">sekarang</span>
        </div>
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
        {Object.values(KETERANGAN).map(({ teks, pola }) => (
          <li key={pola} className="flex items-center gap-2">
            <span
              aria-hidden
              className={`${pola} h-4 w-7 border border-biji`}
            />
            {teks}
          </li>
        ))}
      </ul>
    </div>
  );
}
