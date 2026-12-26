import type { MalamIni as Data } from "@/lib/jenis";
import { GarisWaktu } from "./garis-waktu";
import { TandaContoh } from "./tanda-contoh";

function Ringkasan({ malam }: { malam: Data }) {
  if (malam.menitTerbuang === null) {
    return <p>Tidak ada data malam ini. Cek WiFi dan charger alat.</p>;
  }
  return (
    <>
      <p className="font-judul text-3xl font-medium text-balance">
        {malam.menitTerbuang} menit lampu menyala sia-sia.
      </p>
      <p className="mt-1 text-lg">
        {malam.kaliKeluar === 0
          ? "Belum ada yang keluar kamar 10 menit atau lebih."
          : `Dari ${malam.kaliKeluar} kali keluar, ${malam.keluarLampuMenyala} kali lampunya masih menyala.`}
      </p>
      {!malam.jamTidurTercatat && (
        <p className="mt-1">
          Jam tidur belum diisi, jadi dihitung sampai pukul 23.00.
        </p>
      )}
    </>
  );
}

type Props = { malam: Data | null; contoh?: boolean };

export function MalamIni({ malam, contoh = false }: Props) {
  return (
    <section aria-labelledby="judul-malam-ini" className="bg-butter-tua">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <h2 id="judul-malam-ini" className="font-judul text-xl font-semibold">
          Malam ini
        </h2>
        {contoh && <TandaContoh />}
        <div className="mt-4">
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
