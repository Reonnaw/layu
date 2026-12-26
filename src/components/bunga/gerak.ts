import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import { type Group, MathUtils } from "three";

// Setelah lama diam, selang pertama bisa beberapa detik dan membuat adegan melompat.
const SELANG_MAKS = 1 / 30;
const LANGKAH = 4;
const KAKU = 24;
const REDAM = 4.4;

type Pilihan = { awal: number; kecepatan: number; gerakMinimal: boolean };

// Mendekati tujuan lalu berhenti menggambar, supaya GPU diam saat adegan diam.
export function useMendekat(
  tujuan: number,
  { awal, kecepatan, gerakMinimal }: Pilihan,
  terapkan: (nilai: number) => void,
) {
  const kini = useRef(awal);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [tujuan, gerakMinimal, invalidate]);

  useFrame((_, selang) => {
    const jeda = Math.min(selang, SELANG_MAKS);
    const berikut = MathUtils.damp(kini.current, tujuan, kecepatan, jeda);
    const sampai =
      gerakMinimal || Math.abs(berikut - tujuan) < kecepatan * 0.005;
    kini.current = sampai ? tujuan : berikut;
    terapkan(kini.current);
    if (!sampai) invalidate();
  });
}

type Terapkan = (nilai: number, laju: number) => void;

// Pegas yang kurang teredam: bunga jatuh melewati tujuannya, mengayun, lalu diam.
export function usePegas(
  tujuan: number,
  { awal, gerakMinimal }: Omit<Pilihan, "kecepatan">,
  terapkan: Terapkan,
) {
  const nilai = useRef(awal);
  const laju = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [tujuan, gerakMinimal, invalidate]);

  const sentil = useCallback(
    (dorongan: number) => {
      if (gerakMinimal) return;
      laju.current += dorongan;
      invalidate();
    },
    [gerakMinimal, invalidate],
  );

  useFrame((_, selang) => {
    const jeda = Math.min(selang, SELANG_MAKS) / LANGKAH;
    for (let i = 0; i < LANGKAH; i++) {
      const tarikan = (tujuan - nilai.current) * KAKU;
      laju.current += (tarikan - laju.current * REDAM) * jeda;
      nilai.current += laju.current * jeda;
    }
    const diam =
      Math.abs(tujuan - nilai.current) < 0.15 && Math.abs(laju.current) < 1;
    if (gerakMinimal || diam) {
      nilai.current = tujuan;
      laju.current = 0;
    }
    terapkan(nilai.current, laju.current);
    if (!gerakMinimal && !diam) invalidate();
  });

  return sentil;
}
export function useGoyang(simpangan: number, gerakMinimal: boolean) {
  const ref = useRef<Group>(null);
  const kuat = useRef(0);
  const fase = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  const goyang = useCallback(() => {
    if (gerakMinimal) return;
    kuat.current = 1;
    invalidate();
  }, [gerakMinimal, invalidate]);

  useFrame((_, selang) => {
    if (!ref.current || kuat.current === 0) return;
    const jeda = Math.min(selang, SELANG_MAKS);
    fase.current += jeda * 9;
    const berikut = MathUtils.damp(kuat.current, 0, 2.2, jeda);
    kuat.current = berikut < 0.01 ? 0 : berikut;
    ref.current.rotation.z = simpangan * kuat.current * Math.sin(fase.current);
    if (kuat.current > 0) invalidate();
  });

  return { ref, goyang };
}
