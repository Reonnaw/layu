import type { MalamIni as Data } from "@/lib/jenis";
import { GarisWaktu } from "./garis-waktu";
import { Muncul } from "./muncul";
import { TandaContoh } from "./tanda-contoh";

function Ringkasan({ malam }: { malam: Data }) {
  if (malam.menitTerbuang === null) {
    return <p>Tidak ada data malam ini. Cek WiFi dan charger alat.</p>;
  }
  return (
    <Muncul>
      <p className="max-w-[18ch] font-judul text-4xl leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
        {malam.menitTerbuang} menit lampu menyala sia-sia.
      </p>
      <p className="mt-4 text-lg lg:text-xl">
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

type Props = { malam: Data | null; contoh?: boolean };

export function MalamIni({ malam, contoh = false }: Props) {
  return (
    <section aria-labelledby="judul-malam-ini" className="bg-butter-tua">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <h2 id="judul-malam-ini" className="text-xl font-semibold">
          Malam ini
        </h2>
        {contoh && <TandaContoh />}
        <div className="mt-6">
          {malam ? (
            <>
              <Ringkasan malam={malam} />
              {malam.potongan.length > 0 && (
                <GarisWaktu potongan={malam.potongan} />
              )}
            </>
          ) : (
            <p>Pencatatan malam ini dimulai pukul 18.00 WIB.</p>
          )}
        </div>
      </div>
    </section>
  );
}
