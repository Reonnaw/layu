import { TINGKAT } from "@/lib/aturan";

const PENUH = Math.max(...TINGKAT.map(({ kosong }) => kosong));

// Menunjukkan seberapa dekat bunga dengan tundukan berikutnya.
export function SkalaKosong({ detikKosong }: { detikKosong: number }) {
  const isi = Math.min(1, detikKosong / PENUH);
  return (
    <div
      role="img"
      aria-label={`Kamar kosong ${Math.floor(detikKosong / 60)} menit. Bunga menunduk di menit ke-10, 20, dan 30.`}
      className="mt-4 text-sm font-medium lg:mt-9 lg:max-w-md"
    >
      <div className="relative h-3 rounded-full bg-current/15">
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <div
            className="size-full origin-left bg-pangkal transition-transform duration-300 ease-linear"
            style={{ transform: `scaleX(${isi})` }}
          />
        </div>
        {TINGKAT.map(({ kosong }) => (
          <span
            key={kosong}
            className="absolute -inset-y-1 w-0.5 -translate-x-full bg-current"
            style={{ left: `${(kosong / PENUH) * 100}%` }}
          />
        ))}
      </div>
      <div className="relative mt-2 h-lh">
        <span>Kosong</span>
        {TINGKAT.map(({ kosong }) => (
          <span
            key={kosong}
            className="absolute"
            style={{ right: `${(1 - kosong / PENUH) * 100}%` }}
          >
            {kosong / 60} menit
          </span>
        ))}
      </div>
    </div>
  );
}
