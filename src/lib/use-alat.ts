import { useEffect, useState } from "react";
import type { Kamar, RingkasanMalam, Status } from "./jenis";

const SELANG_MS = 5000;

async function ambil<T>(alamat: string, sesiHabis: () => void) {
  const balasan = await fetch(alamat);
  if (balasan.status === 401) sesiHabis();
  if (!balasan.ok) throw new Error(`${alamat} dibalas ${balasan.status}`);
  return (await balasan.json()) as T;
}

export function useStatus(sesiHabis: () => void) {
  const [status, setStatus] = useState<Status | null>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let jam: ReturnType<typeof setInterval> | undefined;
    let aktif = true;

    async function muat() {
      try {
        const baru = await ambil<Status>("/api/status", sesiHabis);
        if (!aktif) return;
        setStatus(baru);
        setGagal(false);
      } catch {
        if (aktif) setGagal(true);
      }
    }
    function atur() {
      clearInterval(jam);
      if (document.visibilityState !== "visible") return;
      void muat();
      jam = setInterval(muat, SELANG_MS);
    }

    atur();
    document.addEventListener("visibilitychange", atur);
    return () => {
      aktif = false;
      clearInterval(jam);
      document.removeEventListener("visibilitychange", atur);
    };
  }, [sesiHabis]);

  return { status, gagal };
}

export function useRiwayat(kamar: Kamar, sesiHabis: () => void) {
  const [hasil, setHasil] = useState<{
    kamar: Kamar;
    malam: RingkasanMalam[] | null;
  } | null>(null);

  useEffect(() => {
    let aktif = true;
    ambil<{ malam: RingkasanMalam[] }>(`/api/riwayat?kamar=${kamar}`, sesiHabis)
      .then(({ malam }) => aktif && setHasil({ kamar, malam }))
      .catch(() => aktif && setHasil({ kamar, malam: null }));
    return () => {
      aktif = false;
    };
  }, [kamar, sesiHabis]);

  if (hasil?.kamar !== kamar) return "memuat" as const;
  return hasil.malam ?? ("gagal" as const);
}
