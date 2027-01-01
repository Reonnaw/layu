import { KepalaKawat } from "./bunga/kepala-kawat";

// Setelah malam selesai, bunganya terbit seperti matahari di ujung halaman.
export function Penutup() {
  return (
    <div aria-hidden className="overflow-clip border-b-24 border-bibir-meja">
      <div className="mx-auto max-w-3xl px-5 bingkai-gulir">
        <svg viewBox="-52 -52 104 54" className="w-full overflow-visible">
          <g className="gulir-gambar-[terbit] [animation-range:entry]! [--dari:3rem] [--putar:-75deg]">
            <KepalaKawat />
          </g>
        </svg>
      </div>
    </div>
  );
}
