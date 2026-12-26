import dynamic from "next/dynamic";
import { DAFTAR_KAMAR, type Kamar, type RingkasanMalam } from "@/lib/jenis";
import { tulisMalam } from "@/lib/waktu";
import { TandaContoh } from "./tanda-contoh";

const GrafikMalam = dynamic(() => import("./grafik-malam"), { ssr: false });

function TabelMalam({ malam }: { malam: RingkasanMalam[] }) {
  return (
    <details className="mt-4">
      <summary className="w-fit cursor-pointer py-2 text-batang underline underline-offset-4">
        Lihat sebagai tabel
      </summary>
      <div className="overflow-x-auto">
        <table className="mt-2 w-full max-w-2xl text-left">
          <thead>
            <tr className="border-b border-batang">
              <th className="py-2 pr-4">Malam</th>
              <th className="py-2 pr-4">Fase</th>
              <th className="py-2 pr-4">Menit terbuang</th>
              <th className="py-2">Keluar, lampu menyala</th>
            </tr>
          </thead>
          <tbody>
            {malam.map((satu) => (
              <tr key={satu.malam} className="border-b border-batang/20">
                <td className="py-2 pr-4">{tulisMalam(satu.malam)}</td>
                <td className="py-2 pr-4">{satu.fase ?? "di luar periode"}</td>
                {satu.menitTerbuang === null ? (
                  <td colSpan={2} className="py-2">
                    tidak ada data
                  </td>
                ) : (
                  <>
                    <td className="py-2 pr-4">
                      {satu.menitTerbuang}
                      {!satu.jamTidurTercatat && " (jam tidur belum diisi)"}
                    </td>
                    <td className="py-2">
                      {satu.keluarLampuMenyala} dari {satu.kaliKeluar}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Isi({ riwayat }: { riwayat: RingkasanMalam[] | "memuat" | "gagal" }) {
  if (riwayat === "memuat") {
    return <p className="min-h-[21rem]">Memuat riwayat kamar.</p>;
  }
  if (riwayat === "gagal") {
    return <p>Riwayat tidak bisa dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  }
  if (riwayat.length === 0) {
    return <p>Belum ada malam yang tercatat di kamar ini.</p>;
  }
  return (
    <>
      <div className="min-h-[280px]">
        <GrafikMalam malam={riwayat} />
      </div>
      <TabelMalam malam={riwayat} />
    </>
  );
}

type Props = {
  kamar: Kamar;
  gantiKamar: (kamar: Kamar) => void;
  riwayat: RingkasanMalam[] | "memuat" | "gagal";
  contoh?: boolean;
};

export function PerMalam({ kamar, gantiKamar, riwayat, contoh }: Props) {
  return (
    <section aria-labelledby="judul-per-malam">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="judul-per-malam" className="font-judul text-xl font-semibold">
            Per malam
          </h2>
          {contoh && <TandaContoh />}
        </div>
        <div role="group" aria-label="Pilih kamar" className="flex">
          {DAFTAR_KAMAR.map((satu) => (
            <button
              key={satu}
              type="button"
              aria-pressed={satu === kamar}
              onClick={() => gantiKamar(satu)}
              className="min-h-11 border border-batang px-4 font-medium text-batang not-first:-ml-px first:rounded-l-kontrol last:rounded-r-kontrol hover:bg-batang/8 focus-visible:z-10 aria-pressed:bg-batang aria-pressed:text-butter"
            >
              Kamar {satu}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6">Menit lampu menyala saat kamar kosong</p>
      <ul className="mt-2 mb-4 flex flex-wrap gap-x-6 gap-y-1">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-4 border border-biji bg-tangkai" />
          Fase diam, bunga sengaja tidak bergerak.
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-4 border border-biji bg-kelopak" />
          Fase aktif, bunga menunduk.
        </li>
      </ul>
      <Isi riwayat={riwayat} />
    </section>
  );
}
