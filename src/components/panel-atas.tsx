import type { CSSProperties, ReactNode } from "react";
import { useGerakMinimal } from "@/lib/use-gerak-minimal";
import { Bunga } from "./bunga/bunga";
import { KalimatStatus } from "./kalimat-status";

type Props = {
  kepala: ReactNode;
  utama: string;
  rincian: string[];
  sudut: number;
  sudutAkhir?: number;
  lampu: boolean;
  children?: ReactNode;
};

export function PanelAtas({
  kepala,
  utama,
  rincian,
  sudut,
  sudutAkhir = sudut,
  lampu,
  children,
}: Props) {
  const gerakMinimal = useGerakMinimal();
  return (
    <div
      data-lampu={lampu}
      style={{ "--layu": `${sudutAkhir}%` } as CSSProperties}
      className="group/kamar relative isolate overflow-hidden kamar transition-colors delay-200 duration-200 data-[lampu=false]:text-butter lg:min-h-(--tinggi)"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-dinding-malam">
        <div className="absolute inset-x-0 top-(--tepi-meja) bottom-0 bg-meja-malam" />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 cahaya bg-[color-mix(in_oklab,var(--color-dinding-layu)_var(--layu),var(--color-dinding))]"
      >
        <div className="absolute inset-x-0 top-(--tepi-meja) bottom-0 bg-meja" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:absolute lg:inset-x-0 lg:top-0">
        {kepala}
      </div>
      <div className="mx-auto max-w-7xl px-5 pb-8 sm:px-8 lg:flex lg:min-h-(--tinggi) lg:items-center lg:pt-16 lg:pb-[calc(var(--tinggi)*0.14)]">
        <div className="relative z-10 max-lg:mt-(--tinggi) lg:max-w-[56%]">
          <KalimatStatus teks={utama} />
          <ul className="mt-4 min-h-[2lh] text-lg leading-snug font-medium lg:mt-6 lg:min-h-[3lh] lg:text-xl">
            {rincian.map((baris) => (
              <li key={baris}>{baris}</li>
            ))}
          </ul>
          {children}
        </div>
      </div>
      <div className="absolute inset-x-0 top-(--atas) h-(--tinggi) lg:left-auto lg:w-3/5">
        <Bunga
          sudut={gerakMinimal ? sudutAkhir : sudut}
          lampu={lampu}
          gerakMinimal={gerakMinimal}
        />
      </div>
    </div>
  );
}
