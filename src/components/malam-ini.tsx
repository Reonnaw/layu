import type { MalamIni as Data } from "@/lib/jenis";
import { Gedung, KETERANGAN } from "./gedung";
import { Muncul } from "./muncul";
import { TandaContoh } from "./tanda-contoh";

function Ringkasan({ malam }: { malam: Data }) {
  if (malam.menitTerbuang === null) {
    return <p>Tidak ada data malam ini. Cek WiFi dan charger alat.</p>;
  }
  return (
    <Muncul>
      <p className="max-w-[8em] font-judul text-[2.5rem] leading-[1.18] font-medium sm:text-5xl lg:text-[3.5rem]">
        <span className="box-decoration-clone rounded-lg bg-kelopak px-2.5 whitespace-nowrap">
          {malam.menitTerbuang} menit
        </span>{" "}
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

function CaraBacaGedung() {
  return (
    <div className="mt-8">
      <p>Satu lantai satu jam, satu jendela lima menit.</p>
      <ul className="mt-3 grid w-fit gap-x-7 gap-y-2 sm:grid-cols-2">
        {Object.values(KETERANGAN).map(({ teks, pola }) => (
          <li key={pola} className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={`${pola} h-6 w-4.5 rounded-t border border-meja-malam`}
            />
            {teks}
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = { malam: Data | null; contoh?: boolean };

export function MalamIni({ malam, contoh = false }: Props) {
  const adaPotongan = malam !== null && malam.potongan.length > 0;
  return (
    <section
      aria-labelledby="judul-malam-ini"
      className={adaPotongan ? "border-b-[1.25rem] border-meja" : ""}
    >
      <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[5fr_7fr] lg:items-end">
        <div className="lg:pb-16">
          <h2 id="judul-malam-ini" className="text-xl font-semibold">
            Malam ini
          </h2>
          {contoh && <TandaContoh />}
          <div className="mt-6">
            {malam ? (
              <Ringkasan malam={malam} />
            ) : (
              <p>Pencatatan malam ini dimulai pukul 18.00 WIB.</p>
            )}
          </div>
          {adaPotongan && <CaraBacaGedung />}
        </div>
        {adaPotongan && <Gedung potongan={malam.potongan} />}
      </div>
    </section>
  );
}
