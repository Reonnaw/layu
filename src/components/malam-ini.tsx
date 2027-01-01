import { menitKosong } from "@/lib/jendela";
import type { MalamIni as Data } from "@/lib/jenis";
import { useMaju } from "@/lib/use-maju";
import { Gedung, KETERANGAN } from "./gedung";
import { Muncul } from "./muncul";
import { TandaContoh } from "./tanda-contoh";

function Ringkasan({ malam, menit }: { malam: Data; menit: number }) {
  if (malam.menitTerbuang === null) {
    return <p>Tidak ada data malam ini. Cek WiFi dan charger alat.</p>;
  }
  return (
    <Muncul>
      <p className="max-w-[8em] font-judul text-[2.5rem] leading-[1.18] font-medium sm:text-5xl lg:text-[clamp(2.75rem,4.6vw,4.75rem)]">
        <span className="sr-only">{malam.menitTerbuang} menit</span>
        <span
          aria-hidden
          className="box-decoration-clone rounded-lg bg-kelopak px-2.5 whitespace-nowrap text-biji"
        >
          {menit} menit
        </span>
        {/* Baris dikunci supaya tulisannya tidak melompat saat angkanya berjalan. */}
        <br />
        lampu menyala <span className="whitespace-nowrap">sia-sia.</span>
      </p>
      <p className="mt-5 max-w-[34ch] text-lg">
        {malam.kaliKeluar === 0
          ? "Belum ada yang keluar kamar 10 menit atau lebih."
          : `Dari ${malam.kaliKeluar} kali keluar, ${malam.keluarLampuMenyala} kali lampunya masih menyala.`}
      </p>
      {!malam.jamTidurTercatat && (
        <p className="mt-1">
          Jam tidur belum diisi, jadi dihitung sampai pukul 23.00.
        </p>
      )}
    </Muncul>
  );
}

const acak = (nomor: number, benih: number) => {
  const x = Math.sin(nomor * 12.9898 + benih * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
// Dalam persen. Langit di belakang tulisan dikosongkan supaya titiknya tidak mengganggu.
const BINTANG = Array.from({ length: 90 }, (_, i) => ({
  x: Number((acak(i, 1) * 100).toFixed(2)),
  y: Number((acak(i, 2) * 100).toFixed(2)),
  jari: Number((0.8 + acak(i, 3) ** 3 * 2).toFixed(2)),
})).filter(({ x, y }) => x > 53 || y < 13);

function Langit() {
  return (
    <svg
      aria-hidden
      className="absolute inset-0 size-full fill-butter max-lg:hidden"
    >
      {BINTANG.map(({ x, y, jari }) => (
        <circle key={x} cx={`${x}%`} cy={`${y}%`} r={jari} />
      ))}
    </svg>
  );
}

function CaraBacaGedung() {
  return (
    <div className="mt-8">
      <p>Satu lantai satu jam, satu jendela lima menit.</p>
      <ul className="mt-3 grid w-fit gap-x-7 gap-y-2 sm:grid-cols-2">
        {Object.values(KETERANGAN).map(({ teks, pola }) => (
          <li key={pola} className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={`${pola} h-6 w-4.5 rounded-t border border-butter/40`}
            />
            {teks}
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = { malam: Data | null; contoh?: boolean };

// Menggulir bagian ini menjalankan malamnya: jam bergerak, jendela menyala satu per satu,
// dan menit yang terbuang ikut bertambah.
export function MalamIni({ malam, contoh = false }: Props) {
  const { ref, maju } = useMaju<HTMLElement>();
  const potongan = malam?.potongan ?? [];
  const adaPotongan = potongan.length > 0;
  const mulai = potongan[0]?.mulai ?? 0;
  const selesai = potongan.at(-1)?.selesai ?? 0;
  const kini = mulai + (selesai - mulai) * maju;
  // Angka akhirnya selalu dari hitungan malam itu, bukan dari gambar ini.
  const menitAkhir = malam?.menitTerbuang ?? 0;
  const menit =
    maju === 1 ? menitAkhir : Math.min(menitAkhir, menitKosong(potongan, kini));

  return (
    <section
      ref={ref}
      aria-labelledby="judul-malam-ini"
      className={`relative bg-malam text-butter ${adaPotongan ? "lekat:h-[280svh]" : "pb-24"}`}
    >
      <div
        className={`overflow-hidden ${adaPotongan ? "lekat:sticky lekat:top-0 lekat:h-svh" : ""}`}
      >
        <Langit />
        <div className="relative mx-auto grid h-full max-w-7xl gap-x-16 gap-y-10 px-5 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[5fr_7fr] lg:items-end lekat:pt-6">
          <div className="lg:pb-28 lekat:self-center lekat:pb-12">
            <h2 id="judul-malam-ini" className="text-xl font-semibold">
              Malam ini
            </h2>
            {contoh && <TandaContoh />}
            <div className="mt-6">
              {malam ? (
                <Ringkasan malam={malam} menit={menit} />
              ) : (
                <p>Pencatatan malam ini dimulai pukul 18.00 WIB.</p>
              )}
            </div>
            {adaPotongan && <CaraBacaGedung />}
          </div>
          {adaPotongan && (
            <Gedung potongan={potongan} kini={kini} maju={maju} />
          )}
        </div>
      </div>
    </section>
  );
}
