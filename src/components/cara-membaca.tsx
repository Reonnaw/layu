import { useMuncul } from "@/lib/use-muncul";
import { Muncul } from "./muncul";

const ISI = [
  {
    pokok: "Hanya data malam",
    uraian: "Yang dihitung hanya pukul 18.00 sampai jam tidur.",
  },
  {
    pokok: "Diam bisa terbaca kosong",
    uraian:
      "Sensor hanya menangkap gerakan, jadi orang yang diam lama bisa dianggap tidak ada.",
  },
  {
    pokok: "Baru tiga kamar",
    uraian: "Hasilnya belum tentu berlaku untuk kamar lain.",
  },
];

const TARIK: Keyframe[] = [
  { transform: "scaleX(0)" },
  { transform: "scaleX(1)" },
];

function Baris({ pokok, uraian }: (typeof ISI)[number]) {
  const garis = useMuncul<HTMLDivElement>(TARIK, 1200);
  return (
    <li>
      <div ref={garis} className="h-0.5 origin-left bg-biji" />
      <Muncul className="grid gap-x-10 gap-y-1 py-6 sm:grid-cols-[2fr_3fr] sm:items-baseline sm:py-8">
        <h3 className="font-judul text-2xl text-balance sm:text-3xl">
          {pokok}
        </h3>
        <p className="max-w-[52ch] text-lg text-pretty">{uraian}</p>
      </Muncul>
    </li>
  );
}

export function CaraMembaca() {
  return (
    <section aria-labelledby="judul-cara">
      <h2 id="judul-cara" className="mb-6 text-xl font-semibold">
        Cara membaca data ini
      </h2>
      <ul>
        {ISI.map((satu) => (
          <Baris key={satu.pokok} {...satu} />
        ))}
      </ul>
    </section>
  );
}
