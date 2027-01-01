"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useSyncExternalStore } from "react";
import { FormMasuk } from "./form-masuk";
import { Kepala } from "./kepala";
import { TampilanAlat } from "./tampilan-alat";
import { TampilanDemo } from "./tampilan-demo";
import { tombolPanel } from "./tombol";

const TampilanLangsung = dynamic(() => import("./tampilan-langsung"), {
  ssr: false,
});

// Kode ditulis setelah # supaya tidak ikut terkirim ke server web.
const kodeDiAlamat = () => location.hash.match(/^#alat=(\w+)$/)?.[1] ?? null;

function saatAlamatBerubah(berubah: () => void) {
  addEventListener("hashchange", berubah);
  return () => removeEventListener("hashchange", berubah);
}

export function Layar() {
  const kode = useSyncExternalStore(
    saatAlamatBerubah,
    kodeDiAlamat,
    () => null,
  );
  const [masuk, setMasuk] = useState(false);
  const [demo, setDemo] = useState(true);
  const [gagalKeluar, setGagalKeluar] = useState(false);

  const sesiHabis = useCallback(() => {
    setMasuk(false);
    setDemo(true);
  }, []);

  async function keluar() {
    try {
      const balasan = await fetch("/api/keluar", { method: "POST" });
      if (!balasan.ok) throw new Error(`/api/keluar dibalas ${balasan.status}`);
      setGagalKeluar(false);
      sesiHabis();
    } catch {
      setGagalKeluar(true);
    }
  }

  if (kode) return <TampilanLangsung key={kode} kode={kode} />;

  if (!masuk) {
    return (
      <TampilanDemo
        kepala={
          <Kepala>
            <span>Mode demo</span>
            <FormMasuk
              saatMasuk={() => {
                setMasuk(true);
                setDemo(false);
              }}
            />
          </Kepala>
        }
      />
    );
  }

  const kepala = (
    <Kepala>
      {gagalKeluar && <span role="alert">Belum keluar, coba lagi.</span>}
      <button
        type="button"
        className={tombolPanel}
        onClick={() => setDemo(!demo)}
      >
        {demo ? "Lihat data alat" : "Lihat mode demo"}
      </button>
      <button type="button" className={tombolPanel} onClick={keluar}>
        Keluar
      </button>
    </Kepala>
  );
  return demo ? (
    <TampilanDemo kepala={kepala} />
  ) : (
    <TampilanAlat kepala={kepala} sesiHabis={sesiHabis} />
  );
}
