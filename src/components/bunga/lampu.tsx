import { useEffect, useRef } from "react";
import {
  Color,
  type DirectionalLight,
  DoubleSide,
  type HemisphereLight,
  MathUtils,
  type MeshStandardMaterial,
} from "three";
import { useGoyang, useMendekat } from "./gerak";
import { kapLampu } from "./geometri";
import { WARNA } from "./ukuran";

const TALI = 34;
// Di kiri depan bunga: arah hadap kepalanya, dan di luar jangkauan tombol di kepala halaman.
const LETAK = [-8.6, 25.6 + TALI, -2] as const;
const REDUP = {
  langit: 1.1,
  utama: 0.5,
  samping: 0.8,
  warna: new Color("#a9bfd6"),
};
const TERANG = {
  langit: 1.7,
  utama: 3.5,
  samping: 1.2,
  warna: new Color("#ffe6b8"),
};

type Props = { menyala: boolean; gerakMinimal: boolean };

export function Lampu({ menyala, gerakMinimal }: Props) {
  const langit = useRef<HemisphereLight>(null);
  const utama = useRef<DirectionalLight>(null);
  const samping = useRef<DirectionalLight>(null);
  const bohlam = useRef<MeshStandardMaterial>(null);
  const { ref: gantungan, goyang } = useGoyang(0.05, gerakMinimal);
  const tujuan = menyala ? 1 : 0;

  useMendekat(tujuan, { awal: tujuan, kecepatan: 6, gerakMinimal }, (nyala) => {
    if (
      !langit.current ||
      !utama.current ||
      !samping.current ||
      !bohlam.current
    )
      return;
    langit.current.intensity = MathUtils.lerp(
      REDUP.langit,
      TERANG.langit,
      nyala,
    );
    utama.current.intensity = MathUtils.lerp(REDUP.utama, TERANG.utama, nyala);
    utama.current.color.lerpColors(REDUP.warna, TERANG.warna, nyala);
    samping.current.intensity = MathUtils.lerp(
      REDUP.samping,
      TERANG.samping,
      nyala,
    );
    bohlam.current.emissiveIntensity = nyala * 1.6;
  });
  useEffect(() => goyang(), [menyala, goyang]);

  return (
    <>
      <hemisphereLight ref={langit} args={["#fff6e0", "#b89b6e"]} />
      <directionalLight
        ref={utama}
        position={[-14, 42, 28]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={22}
        shadow-camera-top={26}
        shadow-camera-bottom={-22}
        shadow-camera-far={90}
        shadow-bias={-0.002}
        shadow-normalBias={0.18}
        shadow-radius={5}
      />
      <directionalLight ref={samping} position={[24, 14, 38]} />
      <group ref={gantungan} position={LETAK}>
        <group position-y={-TALI}>
          <mesh geometry={kapLampu}>
            <meshStandardMaterial
              color={WARNA.lampu}
              roughness={0.55}
              side={DoubleSide}
            />
          </mesh>
          <mesh position-y={0.7}>
            <sphereGeometry args={[1.35, 24, 16]} />
            <meshStandardMaterial
              ref={bohlam}
              color="#e9dcc0"
              emissive="#ffe9a8"
            />
          </mesh>
          <mesh position-y={4 + TALI / 2}>
            <cylinderGeometry args={[0.1, 0.1, TALI, 8]} />
            <meshStandardMaterial color={WARNA.bijiTerang} roughness={0.9} />
          </mesh>
        </group>
      </group>
    </>
  );
}
