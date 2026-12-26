import { useEffect, useRef } from "react";
import { KUERI_GERAK_MINIMAL } from "./use-gerak-minimal";

export const NAIK: Keyframe[] = [
  { transform: "translateY(2.5rem)", opacity: 0 },
  { transform: "none", opacity: 1 },
];

export function saatTerlihat(elemen: Element, aksi: () => void) {
  const pengamat = new IntersectionObserver(
    ([satu]) => {
      if (!satu.isIntersecting) return;
      pengamat.disconnect();
      aksi();
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  pengamat.observe(elemen);
  return () => pengamat.disconnect();
}

// Bingkai harus konstanta di luar komponen, karena dipakai sebagai dependensi effect.
export function useMuncul<T extends Element>(
  bingkai: Keyframe[],
  lama = 800,
  jeda = 0,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const elemen = ref.current;
    if (!elemen || matchMedia(KUERI_GERAK_MINIMAL).matches) return;
    // Keadaan awal dipasang lewat animasi yang dijeda, jadi tanpa JavaScript isinya
    // tetap terlihat.
    const gerak = elemen.animate(bingkai, {
      duration: lama,
      delay: jeda,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      fill: "backwards",
    });
    gerak.pause();
    const berhenti = saatTerlihat(elemen, () => gerak.play());
    return () => {
      berhenti();
      gerak.cancel();
    };
  }, [bingkai, lama, jeda]);

  return ref;
}
