import { useEffect, useReducer } from "react";
import { type Gerak, TEGAK, gerakBerikutnya } from "./aturan";

const DETIK_PER_DETIK = 60;
const SELANG_MS = 250;

type Demo = {
  lampu: boolean;
  diKamar: boolean;
  detikKosong: number;
  gerak: Gerak;
};
type Aksi =
  | { jenis: "lampu" | "orang" | "ulangi" }
  | { jenis: "waktu"; selang: number };

const AWAL: Demo = {
  lampu: true,
  diKamar: true,
  detikKosong: 0,
  gerak: TEGAK,
};

function ubah(demo: Demo, aksi: Aksi): Demo {
  switch (aksi.jenis) {
    case "lampu":
      return { ...demo, lampu: !demo.lampu };
    case "orang":
      return { ...demo, diKamar: !demo.diKamar, detikKosong: 0 };
    case "ulangi":
      return AWAL;
    case "waktu": {
      // Objek yang sama membuat React tidak menggambar ulang saat tidak ada perubahan.
      if (demo.diKamar && demo.gerak === TEGAK) return demo;
      const detikKosong = demo.diKamar ? 0 : demo.detikKosong + aksi.selang;
      const gerak = gerakBerikutnya(
        demo.gerak,
        demo.lampu,
        detikKosong,
        aksi.selang,
      );
      return { ...demo, detikKosong, gerak };
    }
  }
}

export function useDemo() {
  const [demo, kirim] = useReducer(ubah, AWAL);

  useEffect(() => {
    let terakhir = performance.now();
    const jam = setInterval(() => {
      const kini = performance.now();
      const selang = ((kini - terakhir) / 1000) * DETIK_PER_DETIK;
      terakhir = kini;
      kirim({ jenis: "waktu", selang });
    }, SELANG_MS);
    return () => clearInterval(jam);
  }, []);

  return { demo, kirim };
}
