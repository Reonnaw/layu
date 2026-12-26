import type { ReactNode } from "react";
import { useGerakMinimal } from "@/lib/use-gerak-minimal";
import { Bunga } from "./bunga/bunga";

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
    <div className="bg-dinding-malam text-butter">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {kepala}
        <main className="grid pb-8 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:pb-0">
          <div className="lg:py-16">
            <p className="flex min-h-[3lh] max-w-[13ch] items-end font-judul text-[2.5rem] leading-[1.04] font-semibold text-balance text-kelopak sm:text-6xl lg:text-7xl">
              {utama}
            </p>
            <ul className="mt-4 min-h-[2lh] text-lg leading-snug lg:mt-6 lg:min-h-[3lh]">
              {rincian.map((baris) => (
                <li key={baris}>{baris}</li>
              ))}
            </ul>
            {children}
          </div>
          <div className="-mx-5 h-[42svh] min-h-72 max-lg:order-first sm:mx-0 lg:h-[min(80svh,42rem)]">
            <Bunga
              sudut={gerakMinimal ? sudutAkhir : sudut}
              lampu={lampu}
              gerakMinimal={gerakMinimal}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
