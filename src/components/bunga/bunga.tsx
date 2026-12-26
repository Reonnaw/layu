"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { kalimatSudut } from "@/lib/kalimat";
import { BungaSvg } from "./bunga-svg";

const Adegan = dynamic(() => import("./adegan"), { ssr: false });

let webgl: boolean | undefined;
function adaWebgl() {
  if (webgl === undefined) {
    const konteks = document.createElement("canvas").getContext("webgl2");
    webgl = konteks !== null;
    konteks?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}

const tidakBerubah = () => () => {};

type Props = { sudut: number; lampu: boolean; gerakMinimal: boolean };

export function Bunga(props: Props) {
  // null selama render di server, saat dukungan WebGL belum diketahui.
  const bisa3D = useSyncExternalStore(tidakBerubah, adaWebgl, () => null);
  // OrbitControls memasang touch-action none di elemennya, padahal halaman harus tetap
  // bisa digulir saat jari mulai dari atas bunga.
  return (
    <div
      role="img"
      aria-label={`Bunga matahari LAYU. ${kalimatSudut(props.sudut)}`}
      className="size-full **:touch-pan-y!"
    >
      {bisa3D === true && <Adegan {...props} />}
      {bisa3D === false && <BungaSvg {...props} />}
    </div>
  );
}
