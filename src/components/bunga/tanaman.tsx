import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  type BufferGeometry,
  Color,
  type Group,
  type Material,
  MathUtils,
  Vector3,
} from "three";
import { buatBahanBulu, kering, lapisiBulu } from "./bulu";
import { dasarKepala, kubah } from "./geometri";
import { usePegas } from "./gerak";
import { kelopak, lemaskanKelopak } from "./kelopak";
import { lengkungTangkai, RUAS_TANGKAI, RUAS_TEMPAT_DAUN } from "./lengkung";
import { buatTabung, isiTabung } from "./tabung";
import { ARAH_HADAP, TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

const SUDUT_PENUH = 100;
const RUAS_DAUN = 24;
const POROS_TANGKAI = new Vector3(1, 0, 0);
const POROS_DAUN = new Vector3(0, 0, 1);

const { tangkai: UKURAN_TANGKAI, daun: UKURAN_DAUN } = UKURAN;
const tangkai = buatTabung(
  RUAS_TANGKAI,
  UKURAN_TANGKAI.panjang,
  UKURAN_TANGKAI.jari,
);
const daun = ([1, -1] as const).map((sisi) => ({
  sisi,
  bentuk: buatTabung(RUAS_DAUN, UKURAN_DAUN.panjang, UKURAN_DAUN.jari),
}));

// Lilitan tebal di bawah daun hijau kebiruan seperti kawatnya, di atasnya hijau daun.
const warnaTangkai = new Float32Array(
  tangkai.getAttribute("position").count * 3,
);
for (let i = 0; i < warnaTangkai.length / 3; i++) {
  const ruas = Math.floor(i / (warnaTangkai.length / 3 / (RUAS_TANGKAI + 1)));
  new Color(ruas > RUAS_TEMPAT_DAUN ? WARNA.daun : WARNA.tangkai).toArray(
    warnaTangkai,
    i * 3,
  );
}
tangkai.setAttribute("color", new BufferAttribute(warnaTangkai, 3));

const jariTangkai = (s: number) => {
  const ruas = s * RUAS_TANGKAI;
  const lilitan =
    MathUtils.smoothstep(ruas, 7.5, 8.5) -
    MathUtils.smoothstep(ruas, RUAS_TEMPAT_DAUN, RUAS_TEMPAT_DAUN + 1.5);
  return UKURAN_TANGKAI.jari * (1 + 0.9 * lilitan);
};
const jariDaun = (s: number) =>
  UKURAN_DAUN.jari * Math.sqrt(1 - Math.max(0, (s - 0.92) / 0.08) ** 2);

function lengkungDaun(sisi: 1 | -1, layu: number) {
  const awal = MathUtils.lerp(0.85, -0.35, layu);
  const akhir = MathUtils.lerp(-1.4, -1.65, layu);
  const ruas = UKURAN_DAUN.panjang / RUAS_DAUN;
  const garis = [new Vector3()];
  for (let i = 1; i <= RUAS_DAUN; i++) {
    const arah = MathUtils.lerp(awal, akhir, ((i - 0.5) / RUAS_DAUN) ** 0.9);
    const { x, y } = garis[i - 1];
    garis.push(
      new Vector3(
        x + Math.cos(arah) * ruas * sisi,
        y + Math.sin(arah) * ruas,
        0,
      ),
    );
  }
  return garis;
}

function bentuk(derajat: number, laju: number) {
  const layu = MathUtils.clamp(derajat / SUDUT_PENUH, 0, 1);
  const garis = lengkungTangkai(derajat);
  isiTabung(
    tangkai,
    garis.map(({ y, z }) => new Vector3(0, y, z)),
    POROS_TANGKAI,
    jariTangkai,
  );
  for (const { sisi, bentuk } of daun) {
    isiTabung(bentuk, lengkungDaun(sisi, layu), POROS_DAUN, jariDaun);
  }
  const ujung = garis[RUAS_TANGKAI];
  lemaskanKelopak(
    layu,
    ujung.arah,
    MathUtils.clamp(-laju * 0.0022, -0.35, 0.35),
  );
  kering.value = 0.85 * layu ** 1.5;
  return { ujung, ketiak: garis[RUAS_TEMPAT_DAUN], layu };
}
bentuk(SUDUT_PENUH, 0);

const bahanKelopak = buatBahanBulu({
  warnaKering: WARNA.kering,
  panjang: 0.2,
  kerapatan: 20,
  beralur: true,
});
const bahanKubah = buatBahanBulu({
  warna: WARNA.biji,
  warnaKering: WARNA.biji,
  panjang: 0.13,
  kerapatan: 24,
});
const bahanDaun = buatBahanBulu({
  warna: WARNA.daun,
  warnaKering: WARNA.daunKering,
  panjang: 0.16,
  kerapatan: 18,
});
const bahanTangkai = buatBahanBulu({
  warnaKering: WARNA.daunKering,
  panjang: 0.07,
  kerapatan: 24,
});

function Berbulu({ kulit, bahan }: { kulit: BufferGeometry; bahan: Material }) {
  const bulu = useMemo(() => lapisiBulu(kulit), [kulit]);
  return (
    <>
      <mesh
        geometry={kulit}
        material={bahan}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <mesh
        geometry={bulu}
        material={bahan}
        receiveShadow
        frustumCulled={false}
      />
    </>
  );
}

type Props = { sudut: number; lampu: boolean; gerakMinimal: boolean };

export function Tanaman({ sudut, lampu, gerakMinimal }: Props) {
  const kepala = useRef<Group>(null);
  const wajah = useRef<Group>(null);
  const ketiakDaun = useRef<Group>(null);

  // Bunga selalu masuk dari keadaan layu, lalu bangun ke sudut yang sebenarnya.
  const sentil = usePegas(
    sudut,
    { awal: SUDUT_PENUH, gerakMinimal },
    (derajat, laju) => {
      if (!kepala.current || !wajah.current || !ketiakDaun.current) return;
      const { ujung, ketiak, layu } = bentuk(derajat, laju);
      kepala.current.position.set(0, ujung.y, ujung.z);
      kepala.current.rotation.x = ujung.arah;
      // Saat segar wajahnya menoleh ke pembaca, saat layu ikut jatuh bersama tangkai.
      wajah.current.rotation.y = -0.8 * ARAH_HADAP * (1 - layu);
      ketiakDaun.current.position.set(0, ketiak.y, ketiak.z);
      ketiakDaun.current.rotation.x = ketiak.arah * (1 - 0.8 * layu);
    },
  );
  useEffect(() => sentil(45), [lampu, sentil]);
  // Fungsi baru di tiap render dianggap perubahan adegan dan membuat GPU menggambar lagi.
  const goyang = useCallback(() => sentil(35), [sentil]);

  return (
    <group position-y={TINGGI_SIKU}>
      <Berbulu kulit={tangkai} bahan={bahanTangkai} />
      <group ref={ketiakDaun}>
        {daun.map(({ sisi, bentuk }) => (
          <Berbulu key={sisi} kulit={bentuk} bahan={bahanDaun} />
        ))}
      </group>
      <group ref={kepala} onPointerOver={goyang}>
        <group ref={wajah} position-z={0.35}>
          <Berbulu kulit={dasarKepala} bahan={bahanDaun} />
          <Berbulu kulit={kelopak} bahan={bahanKelopak} />
          <Berbulu kulit={kubah} bahan={bahanKubah} />
        </group>
      </group>
    </group>
  );
}
