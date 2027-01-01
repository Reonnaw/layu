import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { DAFTAR_KAMAR, type Kamar, type RingkasanMalam } from "@/lib/jenis";
import { saatTerlihat } from "@/lib/use-muncul";
import { tulisMalam } from "@/lib/waktu";
import { TandaContoh } from "./tanda-contoh";

const TANDA_FASE = "size-4 shrink-0 rounded-[5px] border-2 border-biji";

const GrafikMalam = dynamic(() => import("./grafik-malam"), { ssr: false });

function TabelMalam({ malam }: { malam: RingkasanMalam[] }) {
  return (
    <details className="mt-4">
      <summary className="w-fit cursor-pointer py-2 font-medium text-karamel underline decoration-2 underline-offset-4 hover:text-biji">
        Lihat sebagai tabel
      </summary>
      <div className="overflow-x-auto">
        <table className="mt-2 w-full max-w-2xl text-left">
          <thead>
            <tr className="border-b-2 border-biji">
              <th className="py-2 pr-4">Malam</th>
              <th className="py-2 pr-4">Fase</th>
              <th className="py-2 pr-4">Menit terbuang</th>
              <th className="py-2">Keluar, lampu menyala</th>
            </tr>
          </thead>
          <tbody>
            {malam.map((satu) => (
              <tr key={satu.malam} className="border-b border-biji/15">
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

function Grafik({ malam }: { malam: RingkasanMalam[] }) {
  const wadah = useRef<HTMLDivElement>(null);
  const [terlihat, setTerlihat] = useState(false);

  // Grafik baru dipasang saat terlihat, supaya batangnya tumbuh di depan pembaca.
  useEffect(() => saatTerlihat(wadah.current!, () => setTerlihat(true)), []);

  return (
    <div ref={wadah} className="min-h-[380px]">
      {terlihat && <GrafikMalam malam={malam} />}
    </div>
  );
}

function PilihKamar({
  kamar,
  gantiKamar,
}: Pick<Props, "kamar" | "gantiKamar">) {
  return (
    <div
      role="group"
      aria-label="Pilih kamar"
      className="relative grid w-fit grid-cols-3 rounded-kontrol border-2 border-biji"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1/3 rounded-[11px] bg-biji transition-transform duration-400 ease-lembut"
        style={{
          transform: `translateX(${DAFTAR_KAMAR.indexOf(kamar) * 100}%)`,
        }}
      />
      {DAFTAR_KAMAR.map((satu) => (
        <button
          key={satu}
          type="button"
          aria-pressed={satu === kamar}
          onClick={() => gantiKamar(satu)}
          className="relative min-h-11 rounded-[11px] px-4 font-semibold transition-colors duration-200 hover:text-karamel aria-pressed:text-butter"
        >
          Kamar {satu}
        </button>
      ))}
    </div>
  );
}

function Isi({ riwayat }: { riwayat: RingkasanMalam[] | "memuat" | "gagal" }) {
  if (riwayat === "memuat") {
    return <p className="min-h-[24rem]">Memuat riwayat kamar.</p>;
  }
  if (riwayat === "gagal") {
    return (
      <p>Riwayat tidak bisa dimuat. Muat ulang halaman untuk mencoba lagi.</p>
    );
  }
  if (riwayat.length === 0) {
    return <p>Belum ada malam yang tercatat di kamar ini.</p>;
  }
  return (
    <>
      <Grafik malam={riwayat} />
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
    <section
      aria-labelledby="judul-per-malam"
      className="relative z-10 -mt-12 rounded-t-[3rem] bg-dinding"
    >
      <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[4fr_8fr] lg:items-center">
        <div>
          <h2 id="judul-per-malam" className="text-xl font-semibold">
            Per malam
          </h2>
          {contoh && <TandaContoh />}
          <p className="mt-6 mb-7 max-w-[14ch] font-judul text-3xl leading-[1.12] font-medium sm:text-4xl lg:text-5xl">
            Menit lampu menyala saat kamar kosong
          </p>
          <PilihKamar kamar={kamar} gantiKamar={gantiKamar} />
          <ul className="mt-7 space-y-2">
            <li className="flex items-center gap-2.5">
              <span aria-hidden className={`${TANDA_FASE} bg-cokelat`} />
              Fase diam, bunga sengaja tidak bergerak.
            </li>
            <li className="flex items-center gap-2.5">
              <span aria-hidden className={`${TANDA_FASE} bg-kelopak`} />
              Fase aktif, bunga menunduk.
            </li>
          </ul>
        </div>
        <div className="min-w-0 rounded-3xl bg-krem px-4 py-6 sm:p-8">
          <Isi riwayat={riwayat} />
        </div>
      </div>
    </section>
  );
}
