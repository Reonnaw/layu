import { useEffect, useRef, useState } from "react";

// Malamnya selesai sedikit sebelum bagiannya lepas, supaya hasil akhirnya sempat terbaca.
const MULAI = 0.04;
const SELESAI = 0.84;

// Seberapa jauh bagian yang menempel sudah digulir, dari 0 sampai 1. Jika isinya tidak
// menempel (layar kecil, gerak minimal, atau tanpa JavaScript) nilainya selalu 1.
export function useMaju<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [maju, setMaju] = useState(1);

  useEffect(() => {
    const ukur = () => {
      const isi = ref.current?.firstElementChild;
      if (!ref.current || !isi) return;
      const { top, height } = ref.current.getBoundingClientRect();
      const lekat = getComputedStyle(isi).position === "sticky";
      const gulir = -top / (height - innerHeight);
      const bagian = (gulir - MULAI) / (SELESAI - MULAI);
      setMaju(lekat ? Math.min(1, Math.max(0, bagian)) : 1);
    };
    const bingkai = requestAnimationFrame(ukur);
    addEventListener("scroll", ukur, { passive: true });
    addEventListener("resize", ukur);
    return () => {
      cancelAnimationFrame(bingkai);
      removeEventListener("scroll", ukur);
      removeEventListener("resize", ukur);
    };
  }, []);

  return { ref, maju };
}
