import type { Keadaan, MalamIni, Potongan } from "@/lib/jenis";
import {
  LAMA_JENDELA,
  type Lantai as DataLantai,
  susunLantai,
} from "@/lib/jendela";
import { tulisJam } from "@/lib/waktu";

export const KETERANGAN: Record<Keadaan, { teks: string; pola: string }> = {
  ada_orang: { teks: "Menyala, ada orang", pola: "pola-ada_orang" },
  kosong: { teks: "Menyala, kamar kosong", pola: "pola-kosong" },
  mati: { teks: "Lampu mati", pola: "pola-mati" },
  tanpa_data: { teks: "Tidak ada data", pola: "pola-tanpa_data" },
};

const uraian = ({ mulai, selesai, keadaan }: Potongan) =>
  `${tulisJam(mulai)} sampai ${tulisJam(selesai)}, ${KETERANGAN[keadaan].teks.toLowerCase()}`;

function Lantai({ mulai, jendela, kini }: DataLantai & { kini: number }) {
  return (
    <div className="grid grid-cols-[3.25rem_1fr] items-center">
      <span className="text-sm font-medium">{tulisJam(mulai)}</span>
      <div className="border-b-2 border-meja-malam bg-dinding-malam px-3 py-2.5 sm:px-5 sm:py-3.5">
        <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5">
          {jendela.map((keadaan, i) => (
            <span
              key={i}
              className={`h-8 overflow-hidden rounded-t-md border sm:h-12 lekat:h-[clamp(2.75rem,8svh,5.5rem)] ${keadaan ? "border-meja-malam bg-meja-malam/60" : "border-dashed border-butter/25"}`}
            >
              {keadaan && (
                <span
                  data-lewat={mulai + i * LAMA_JENDELA < kini}
                  className={`block size-full origin-bottom transition duration-500 ease-lembut data-[lewat=false]:scale-y-0 data-[lewat=false]:opacity-0 ${KETERANGAN[keadaan].pola}`}
                />
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Bulannya sekaligus jam, dan melintas dari kiri ke kanan di atas atap.
function Bulan({ kini, maju }: { kini: number; maju: number }) {
  return (
    <div className="@container ml-[2.75rem] h-36">
      <div
        className="grid size-24 place-items-center rounded-full bg-kelopak font-judul text-2xl font-semibold text-biji"
        style={{
          transform: `translate(calc(${maju} * (100cqw - 6rem)), ${(2 * maju - 1) ** 2 * 2.25}rem)`,
        }}
      >
        {tulisJam(kini)}
      </div>
    </div>
  );
}

type Props = Pick<MalamIni, "potongan"> & { kini: number; maju: number };

export function Gedung({ potongan, kini, maju }: Props) {
  return (
    <div>
      <ol aria-label="Urutan malam ini" className="sr-only">
        {potongan.map((satu) => (
          <li key={satu.mulai}>{uraian(satu)}</li>
        ))}
      </ol>
      <div aria-hidden>
        <Bulan kini={kini} maju={maju} />
        <div className="ml-[2.75rem] h-4 rounded-t-lg bg-meja-malam sm:mr-[-0.5rem]" />
        {susunLantai(potongan).map((lantai) => (
          <Lantai key={lantai.mulai} {...lantai} kini={kini} />
        ))}
        <div className="ml-[3.25rem] h-20 bg-dinding-malam" />
      </div>
    </div>
  );
}
