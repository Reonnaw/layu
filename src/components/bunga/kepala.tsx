import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  type BufferAttribute,
  Color,
  DoubleSide,
  type Group,
  MathUtils,
  MeshStandardMaterial,
} from "three";
import { buatBulu, daun, kelopak, kubah, tangkai } from "./geometri";
import { TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

const SUDUT_PENUH = 100;
const KECEPATAN = 3.5;

const bahanKelopak = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 1,
  side: DoubleSide,
});

// Jumlah seluruh helai paling banyak 6.000.
const buluKelopak = buatBulu({ permukaan: kelopak, jumlah: 4100, panjang: 0.3 });
const buluKubah = buatBulu({ permukaan: kubah, jumlah: 900, panjang: 0.22, warna: WARNA.bijiTerang });
const buluDaun = buatBulu({ permukaan: daun, jumlah: 600, panjang: 0.2, warna: WARNA.daunTerang });
const buluTangkai = buatBulu({ permukaan: tangkai, jumlah: 400, panjang: 0.13, warna: WARNA.tangkai });

const kering = new Color(WARNA.kering).toArray();
const berwarna = [kelopak.getAttribute("color"), buluKelopak.instanceColor].map(
  (atribut) => ({
    atribut: atribut as BufferAttribute,
    segar: atribut!.array.slice(),
  }),
);

function pudarkan(layu: number) {
  // Sisa 5% warna asal menjaga gradasi ke pangkal tetap terlihat saat layu total.
  const campur = 0.95 * layu ** 1.4;
  for (const { atribut, segar } of berwarna) {
    for (let i = 0; i < segar.length; i++) {
      atribut.array[i] = MathUtils.lerp(segar[i], kering[i % 3], campur);
    }
    atribut.needsUpdate = true;
  }
}

type Props = { sudut: number; gerakMinimal: boolean };

export function KepalaBunga({ sudut, gerakMinimal }: Props) {
  const siku = useRef<Group>(null);
  const kini = useRef(sudut);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [sudut, gerakMinimal, invalidate]);

  useFrame((_, selang) => {
    if (!siku.current) return;
    // Setelah lama diam, selang pertama bisa beberapa detik dan membuat bunga melompat.
    const berikut = MathUtils.damp(kini.current, sudut, KECEPATAN, Math.min(selang, 1 / 30));
    const sampai = gerakMinimal || Math.abs(berikut - sudut) < 0.05;
    kini.current = sampai ? sudut : berikut;

    siku.current.rotation.x = MathUtils.degToRad(kini.current);
    pudarkan(kini.current / SUDUT_PENUH);
    if (!sampai) invalidate();
  });

  return (
    <group ref={siku} position-y={TINGGI_SIKU}>
      <mesh geometry={tangkai} castShadow>
        <meshStandardMaterial color={WARNA.tangkai} roughness={1} />
      </mesh>
      <primitive object={buluTangkai} />
      <group position-y={UKURAN.tangkai.panjang}>
        <mesh geometry={kelopak} material={bahanKelopak} castShadow receiveShadow />
        <primitive object={buluKelopak} />
        <mesh geometry={kubah} receiveShadow>
          <meshStandardMaterial color={WARNA.biji} roughness={1} />
        </mesh>
        <primitive object={buluKubah} />
        <mesh geometry={daun} castShadow>
          <meshStandardMaterial color={WARNA.daun} roughness={1} />
        </mesh>
        <primitive object={buluDaun} />
      </group>
    </group>
  );
}
