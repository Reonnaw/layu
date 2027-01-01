import { kalimatAlat } from "@/lib/kalimat";
import { useLangsung } from "@/lib/use-langsung";
import { CaraMembaca } from "./cara-membaca";
import { Kepala } from "./kepala";
import { PanelAtas } from "./panel-atas";
import { Penutup } from "./penutup";
import { tombolPanel } from "./tombol";

export default function TampilanLangsung({ kode }: { kode: string }) {
  const { status, tersambung } = useLangsung(kode);
  const { bacaan } = status;
  const kalimat =
    bacaan || tersambung
      ? kalimatAlat(status)
      : { utama: "Menyambung ke alat.", rincian: [] };

  return (
    <>
      <PanelAtas
        kepala={
          <Kepala>
            <span>Data langsung</span>
            <a href="#" className={`${tombolPanel} inline-flex items-center`}>
              Lihat mode demo
            </a>
          </Kepala>
        }
        utama={kalimat.utama}
        rincian={
          tersambung
            ? kalimat.rincian
            : [...kalimat.rincian, "Broker belum tersambung. Dicoba terus."]
        }
        sudut={bacaan?.sudut ?? 0}
        lampu={bacaan?.lampu ?? false}
        detikKosong={bacaan?.detik_kosong ?? 0}
      />
      <CaraMembaca />
      <Penutup />
    </>
  );
}
