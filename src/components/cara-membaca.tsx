import { GambarGerakan, GambarKamar, GambarMalam } from "./gambar-cara";
import { Muncul } from "./muncul";

const ISI = [
  {
    Gambar: GambarMalam,
    latar: "bg-malam text-butter",
    pokok: "Hanya data malam",
    uraian: "Yang dihitung hanya pukul 18.00 sampai jam tidur.",
  },
  {
    Gambar: GambarGerakan,
    latar: "bg-meja",
    pokok: "Diam bisa terbaca kosong",
    uraian:
      "Sensor hanya menangkap gerakan, jadi orang yang diam lama bisa dianggap tidak ada.",
  },
  {
    Gambar: GambarKamar,
    latar: "bg-dinding",
    pokok: "Baru tiga kamar",
    uraian: "Hasilnya belum tentu berlaku untuk kamar lain.",
  },
];

function Baris({ Gambar, latar, pokok, uraian }: (typeof ISI)[number]) {
  return (
    <li className="group/baris grid items-center gap-x-16 gap-y-6 lg:grid-cols-[7fr_5fr] lg:even:grid-cols-[5fr_7fr]">
      <div
        className={`rounded-[2rem] px-6 py-10 sm:px-14 sm:py-14 lg:group-even/baris:order-2 ${latar}`}
      >
        <Gambar />
      </div>
      <Muncul>
        <h3 className="font-judul text-3xl font-medium text-balance sm:text-4xl lg:text-5xl">
          {pokok}
        </h3>
        <p className="mt-3 max-w-[40ch] text-lg text-pretty lg:text-xl">
          {uraian}
        </p>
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
      <h2 id="judul-cara" className="mb-8 text-xl font-semibold">
        Cara membaca data ini
      </h2>
      <ul className="space-y-16 lg:space-y-24">
        {ISI.map((satu) => (
          <Baris key={satu.pokok} {...satu} />
        ))}
      </ul>
    </section>
  );
}
