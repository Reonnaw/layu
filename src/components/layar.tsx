"use client";

import { useCallback, useState } from "react";
import { FormMasuk } from "./form-masuk";
import { Kepala } from "./kepala";
import { TampilanAlat } from "./tampilan-alat";
import { TampilanDemo } from "./tampilan-demo";
import { tombolPanel } from "./tombol";

export function Layar() {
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
