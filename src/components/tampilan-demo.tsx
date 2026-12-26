import { useState, type ReactNode } from "react";
import { KOSONG_SETELAH } from "@/lib/aturan";
import { MALAM_CONTOH, riwayatContoh } from "@/lib/contoh";
import type { Kamar } from "@/lib/jenis";
import { kalimatKamar, kalimatSudut } from "@/lib/kalimat";
import { useDemo } from "@/lib/use-demo";
import { CaraMembaca } from "./cara-membaca";
import { MalamIni } from "./malam-ini";
import { PanelAtas } from "./panel-atas";
import { PerMalam } from "./per-malam";
import { tombolPanel, tombolPanelUtama } from "./tombol";

export function TampilanDemo({ kepala }: { kepala: ReactNode }) {
  const { demo, kirim } = useDemo();
  const [kamar, setKamar] = useState<Kamar>("A");
  const { lampu, diKamar, detikKosong, gerak } = demo;
  const menunggu =
    lampu && gerak.sisaTahan > 0 && detikKosong < KOSONG_SETELAH;

  return (
    <>
      <PanelAtas
        kepala={kepala}
        utama={kalimatKamar(lampu, detikKosong)}
        rincian={[
          kalimatSudut(gerak.sudut),
          menunggu
            ? "Orang sudah kembali. Bunga menunggu 5 menit, lalu tegak."
            : "Satu detik di sini mewakili satu menit.",
        ]}
        sudut={gerak.sudut}
        sudutAkhir={gerak.laju > 0 ? 0 : gerak.sudut}
        lampu={lampu}
      >
        <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            className={tombolPanelUtama}
            onClick={() => kirim({ jenis: "orang" })}
          >
            {diKamar ? "Keluar kamar" : "Masuk kamar"}
          </button>
          <button
            type="button"
            className={tombolPanel}
            onClick={() => kirim({ jenis: "lampu" })}
          >
            {lampu ? "Matikan lampu" : "Nyalakan lampu"}
          </button>
          <button
            type="button"
            className={tombolPanel}
            onClick={() => kirim({ jenis: "ulangi" })}
          >
            Ulangi
          </button>
        </div>
      </PanelAtas>
      <MalamIni malam={MALAM_CONTOH} contoh />
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-10 sm:px-8 sm:py-14">
        <PerMalam
          kamar={kamar}
          gantiKamar={setKamar}
          riwayat={riwayatContoh(kamar)}
          contoh
        />
        <CaraMembaca />
      </div>
    </>
  );
}
