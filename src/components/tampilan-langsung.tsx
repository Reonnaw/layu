import { kalimatAlat, terputus } from "@/lib/kalimat";
import type { Bacaan } from "@/lib/kiriman";
import { useLangsung } from "@/lib/use-langsung";
import { CaraMembaca } from "./cara-membaca";
import { Kepala } from "./kepala";
import { PanelAtas } from "./panel-atas";
import { Penutup } from "./penutup";
import { tombolPanel } from "./tombol";

function StatusSensor({ bacaan }: { bacaan: Bacaan | null }) {
  const tulis = (nilai: boolean | undefined, benda: string) =>
    nilai === undefined
      ? "Belum ada data"
      : `${nilai ? "Ada" : "Tidak ada"} ${benda}`;
  const sensor = [
    [
      "Sensor cahaya",
      bacaan
        ? `${bacaan.cahaya}, lampu ${bacaan.lampu ? "menyala" : "mati"}`
        : "Belum ada data",
    ],
    ["Sensor gerak (PIR)", tulis(bacaan?.pir, "gerakan")],
    ["Radar", tulis(bacaan?.radar, "orang")],
  ];
  return (
    <dl className="mt-4 grid w-fit grid-cols-[auto_auto] gap-x-6 gap-y-1 font-medium lg:mt-6">
      {sensor.map(([nama, nilai]) => (
        <div key={nama} className="col-span-2 grid grid-cols-subgrid">
          <dt>{nama}</dt>
          <dd className="font-bold">{nilai}</dd>
        </div>
      ))}
    </dl>
  );
}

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
      >
        <StatusSensor
          bacaan={bacaan && !terputus(bacaan, status.sekarang) ? bacaan : null}
        />
      </PanelAtas>
      <CaraMembaca />
      <Penutup />
    </>
  );
}
