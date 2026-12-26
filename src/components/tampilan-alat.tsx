import { useState, type ReactNode } from "react";
import type { Kamar } from "@/lib/jenis";
import { kalimatAlat } from "@/lib/kalimat";
import { useRiwayat, useStatus } from "@/lib/use-alat";
import { CaraMembaca } from "./cara-membaca";
import { MalamIni } from "./malam-ini";
import { PanelAtas } from "./panel-atas";
import { PerMalam } from "./per-malam";

type Props = { kepala: ReactNode; sesiHabis: () => void };

export function TampilanAlat({ kepala, sesiHabis }: Props) {
  const [kamar, setKamar] = useState<Kamar>("A");
  const { status, gagal } = useStatus(sesiHabis);
  const riwayat = useRiwayat(kamar, sesiHabis);

  const kalimat = status
    ? kalimatAlat(status)
    : { utama: "Memuat data alat.", rincian: [] };
  const rincian = gagal
    ? [...kalimat.rincian, "Server tidak menjawab. Dicoba lagi tiap 5 detik."]
    : kalimat.rincian;

  return (
    <>
      <PanelAtas
        kepala={kepala}
        utama={kalimat.utama}
        rincian={rincian}
        sudut={status?.bacaan?.sudut ?? 0}
        lampu={status?.bacaan?.lampu ?? false}
        detikKosong={status?.bacaan?.detik_kosong ?? 0}
      />
      {status && <MalamIni malam={status.malamIni} />}
      <div className="mx-auto max-w-7xl space-y-20 px-5 py-16 sm:px-8 sm:py-24 lg:space-y-28">
        <PerMalam kamar={kamar} gantiKamar={setKamar} riwayat={riwayat} />
        <section aria-labelledby="judul-unduh">
          <h2 id="judul-unduh" className="text-xl font-semibold">
            Unduh data CSV
          </h2>
          <p className="mt-2 flex flex-wrap gap-x-6 font-medium text-karamel">
            <a
              href={`/api/csv?kamar=${kamar}`}
              download
              className="py-2 underline decoration-2 underline-offset-4 hover:text-biji"
            >
              Kamar {kamar} saja
            </a>
            <a
              href="/api/csv?kamar=semua"
              download
              className="py-2 underline decoration-2 underline-offset-4 hover:text-biji"
            >
              Semua kamar
            </a>
          </p>
        </section>
        <CaraMembaca />
      </div>
    </>
  );
}
