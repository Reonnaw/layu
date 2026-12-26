import { useEffect, useRef } from "react";
import {
  type BufferAttribute,
  Color,
  DoubleSide,
  type Group,
  MathUtils,
  MeshPhysicalMaterial,
} from "three";
import { buatBulu } from "./bulu";
import { useGoyang, useMendekat } from "./gerak";
import { daun, kelopak, kubah, tangkai } from "./geometri";
import { TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

const SUDUT_PENUH = 100;

// Kilau tepi (sheen) meniru serat kawat bulu yang menangkap cahaya dari samping.
const beludru = (warna: string, kilau: string) =>
  new MeshPhysicalMaterial({
    color: warna,
    roughness: 1,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: kilau,
  });

const bahanKelopak = beludru("white", WARNA.kelopakTerang);
bahanKelopak.vertexColors = true;
bahanKelopak.side = DoubleSide;
const bahanKubah = beludru(WARNA.biji, WARNA.bijiTerang);
const bahanDaun = beludru(WARNA.daun, WARNA.daunTerang);
const bahanTangkai = beludru(WARNA.tangkai, WARNA.tangkai);

// Jumlah seluruh helai paling banyak 6.000.
const buluKelopak = buatBulu({
  permukaan: kelopak,
  jumlah: 4100,
  panjang: 0.3,
});
const buluKubah = buatBulu({
  permukaan: kubah,
  jumlah: 900,
  panjang: 0.24,
  warna: WARNA.bijiTerang,
});
const buluDaun = buatBulu({
  permukaan: daun,
  jumlah: 600,
  panjang: 0.2,
  warna: WARNA.daunTerang,
});
const buluTangkai = buatBulu({
  permukaan: tangkai,
  jumlah: 400,
  panjang: 0.13,
  warna: WARNA.tangkai,
});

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

type Props = { sudut: number; lampu: boolean; gerakMinimal: boolean };

export function KepalaBunga({ sudut, lampu, gerakMinimal }: Props) {
  const siku = useRef<Group>(null);
  const { ref: ayun, goyang } = useGoyang(0.07, gerakMinimal);

  // Bunga selalu masuk dari keadaan layu, lalu bangun ke sudut yang sebenarnya.
  useMendekat(
    sudut,
    { awal: SUDUT_PENUH, kecepatan: 3.5, gerakMinimal },
    (derajat) => {
      if (siku.current) siku.current.rotation.x = MathUtils.degToRad(derajat);
      pudarkan(derajat / SUDUT_PENUH);
    },
  );
  useEffect(() => goyang(), [lampu, goyang]);

  return (
    <group ref={ayun} position-y={TINGGI_SIKU}>
      <group ref={siku}>
        <mesh geometry={tangkai} material={bahanTangkai} castShadow />
        <primitive object={buluTangkai} />
        <group position-y={UKURAN.tangkai.panjang}>
          <mesh
            geometry={kelopak}
            material={bahanKelopak}
            castShadow
            receiveShadow
            onPointerOver={goyang}
          />
          <primitive object={buluKelopak} />
          <mesh geometry={kubah} material={bahanKubah} receiveShadow />
          <primitive object={buluKubah} />
          <mesh geometry={daun} material={bahanDaun} castShadow />
          <primitive object={buluDaun} />
        </group>
      </group>
    </group>
  );
}
