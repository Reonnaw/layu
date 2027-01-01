import mqtt from "mqtt";
import { useEffect, useState } from "react";
import type { Status } from "./jenis";
import { type Bacaan, bacaPesan } from "./kiriman";

// Halaman https hanya boleh memakai WebSocket yang terenkripsi, yaitu port 8084 di EMQX.
const BROKER = "wss://broker.emqx.io:8084/mqtt";

const detikIni = () => Date.now() / 1000;

export function useLangsung(kode: string) {
  const [bacaan, setBacaan] = useState<Bacaan | null>(null);
  const [tersambung, setTersambung] = useState(false);
  const [sekarang, setSekarang] = useState(detikIni);

  useEffect(() => {
    const klien = mqtt.connect(BROKER);
    klien.on("connect", () => setTersambung(true));
    klien.on("close", () => setTersambung(false));
    klien.on("message", (_, isi) => {
      const baru = bacaPesan(isi.toString(), detikIni());
      if (baru) setBacaan(baru);
    });
    klien.subscribe(kode);
    // Tanpa ini, alat yang berhenti mengirim tidak pernah terlihat terputus.
    const jam = setInterval(() => setSekarang(detikIni()), 1000);
    return () => {
      clearInterval(jam);
      klien.end(true);
    };
  }, [kode]);

  const status: Status = { sekarang, bacaan, periode: null, malamIni: null };
  return { status, tersambung };
}
