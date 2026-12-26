import type { Keadaan, MalamIni, Potongan } from "@/lib/jenis";
import { type Lantai as DataLantai, susunLantai } from "@/lib/jendela";
import { useMuncul } from "@/lib/use-muncul";
import { tulisJam } from "@/lib/waktu";

export const KETERANGAN: Record<Keadaan, { teks: string; pola: string }> = {
  ada_orang: { teks: "Menyala, ada orang", pola: "pola-ada_orang" },
  kosong: { teks: "Menyala, kamar kosong", pola: "pola-kosong" },
  mati: { teks: "Lampu mati", pola: "pola-mati" },
  tanpa_data: { teks: "Tidak ada data", pola: "pola-tanpa_data" },
};

const SAPU: Keyframe[] = [
  { clipPath: "inset(0 100% 0 0)" },
  { clipPath: "inset(0 0 0 0)" },
];

const uraian = ({ mulai, selesai, keadaan }: Potongan) =>
  `${tulisJam(mulai)} sampai ${tulisJam(selesai)}, ${KETERANGAN[keadaan].teks.toLowerCase()}`;

function Lantai({ mulai, jendela, urutan }: DataLantai & { urutan: number }) {
  // Lampu menyala lantai demi lantai, searah jalannya malam.
  const ref = useMuncul<HTMLDivElement>(SAPU, 700, urutan * 160);
  return (
    <div className="grid grid-cols-[3.25rem_1fr] items-center">
      <span className="text-sm font-medium">{tulisJam(mulai)}</span>
      <div className="border-b-2 border-meja-malam bg-dinding-malam px-3 py-2.5 text-butter sm:px-5 sm:py-3.5">
        <div ref={ref} className="grid grid-cols-12 gap-1.5 sm:gap-2.5">
          {jendela.map((keadaan, i) => (
            <span
              key={i}
              className={`h-8 rounded-t-md border sm:h-12 ${keadaan ? `border-meja-malam ${KETERANGAN[keadaan].pola}` : "border-dashed border-butter/25"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Gedung({ potongan }: Pick<MalamIni, "potongan">) {
  return (
    <div>
      <ol aria-label="Urutan malam ini" className="sr-only">
        {potongan.map((satu) => (
          <li key={satu.mulai}>{uraian(satu)}</li>
        ))}
      </ol>
      <div aria-hidden>
        <div className="ml-[2.75rem] h-4 rounded-t-lg bg-meja-malam sm:mr-[-0.5rem]" />
        {susunLantai(potongan).map((lantai, i) => (
          <Lantai key={lantai.mulai} {...lantai} urutan={i} />
        ))}
      </div>
    </div>
  );
}
