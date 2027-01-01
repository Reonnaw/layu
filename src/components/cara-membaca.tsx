import { useMuncul } from "@/lib/use-muncul";
import { GambarGerakan, GambarKamar, GambarMalam } from "./gambar-cara";
import { Muncul } from "./muncul";

const ISI = [
  {
    Gambar: GambarMalam,
    pokok: "Hanya data malam",
    uraian: "Yang dihitung hanya pukul 18.00 sampai jam tidur.",
  },
  {
    Gambar: GambarGerakan,
    pokok: "Diam bisa terbaca kosong",
    uraian:
      "Sensor hanya menangkap gerakan, jadi orang yang diam lama bisa dianggap tidak ada.",
  },
  {
    Gambar: GambarKamar,
    pokok: "Baru tiga kamar",
    uraian: "Hasilnya belum tentu berlaku untuk kamar lain.",
  },
];

const TARIK: Keyframe[] = [
  { transform: "scaleX(0)" },
  { transform: "scaleX(1)" },
];

function Baris({ Gambar, pokok, uraian }: (typeof ISI)[number]) {
  const garis = useMuncul<HTMLDivElement>(TARIK, 1200);
  return (
    <li>
      <div ref={garis} className="h-0.5 origin-left bg-meja" />
      <Muncul className="grid items-center gap-x-14 gap-y-4 py-8 sm:grid-cols-[15rem_1fr] sm:py-10">
        <Gambar />
        <div>
          <h3 className="font-judul text-2xl font-medium text-balance sm:text-3xl">
            {pokok}
          </h3>
          <p className="mt-2 max-w-[52ch] text-lg text-pretty">{uraian}</p>
        </div>
      </Muncul>
    </li>
  );
}

export function CaraMembaca() {
  return (
    <section
      aria-labelledby="judul-cara"
      className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24"
    >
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
