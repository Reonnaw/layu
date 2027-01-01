import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  type BufferGeometry,
  type Group,
  type Material,
  MathUtils,
  Vector3,
} from "three";
import { buatBahanBulu, kering, lapisiBulu } from "./bulu";
import {
  biji,
  dasarKepala,
  GESER_LENGAN,
  isiBiji,
  lapisLengan,
} from "./geometri";
import { usePegas } from "./gerak";
import { kelopak, lemaskanKelopak } from "./kelopak";
import { lengkungTangkai, RUAS_TANGKAI, RUAS_TEMPAT_DAUN } from "./lengkung";
import { buatTabung, isiTabung } from "./tabung";
import { ARAH_HADAP, TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

const SUDUT_PENUH = 100;
const RUAS_DAUN = 20;
const TINGGI_JEPITAN = [4.6, 5.9];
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
  bentuk: buatTabung(
    2 * RUAS_DAUN,
    2 * UKURAN_DAUN.panjang,
    UKURAN_DAUN.jari,
  ),
}));

// Daun adalah satu kawat yang keluar lewat sisi atas dan kembali lewat sisi bawah.
function lengkungDaun(sisi: 1 | -1, layu: number) {
  const awal = MathUtils.lerp(0.75, -0.5, layu);
  const akhir = MathUtils.lerp(-1.15, -1.65, layu);
  const ruas = UKURAN_DAUN.panjang / RUAS_DAUN;
  const atas: Vector3[] = [];
  const bawah: Vector3[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i <= RUAS_DAUN; i++) {
    const s = i / RUAS_DAUN;
    const arah = MathUtils.lerp(awal, akhir, s ** 0.9);
    if (i > 0) {
      x += Math.cos(arah) * ruas;
      y += Math.sin(arah) * ruas;
    }
    const lebar = UKURAN_DAUN.lebar * (1 - 0.5 * layu) * Math.sin(Math.PI * s);
    const keluar = new Vector3(-Math.sin(arah) * sisi, Math.cos(arah), 0);
    const tengah = new Vector3(x * sisi, y, 0);
    atas.push(tengah.clone().addScaledVector(keluar, lebar));
    if (i < RUAS_DAUN) bawah.unshift(tengah.addScaledVector(keluar, -lebar));
  }
  return [...atas, ...bawah];
}

function bentuk(derajat: number, laju: number) {
  const layu = MathUtils.clamp(derajat / SUDUT_PENUH, 0, 1);
  const garis = lengkungTangkai(derajat);
  isiTabung(
    tangkai,
    garis.map(({ y, z }) => new Vector3(0, y, z)),
    POROS_TANGKAI,
    () => UKURAN_TANGKAI.jari,
  );
  for (const { sisi, bentuk } of daun) {
    isiTabung(
      bentuk,
      lengkungDaun(sisi, layu),
      POROS_DAUN,
      () => UKURAN_DAUN.jari,
    );
  }
  const ujung = garis[RUAS_TANGKAI];
  lemaskanKelopak(
    layu,
    ujung.arah,
    MathUtils.clamp(-laju * 0.0022, -0.35, 0.35),
  );
  kering.value = 0.85 * layu ** 1.5;
  return {
    ujung,
    ketiak: garis[RUAS_TEMPAT_DAUN],
    rebah: garis[0].arah,
    layu,
  };
}
bentuk(SUDUT_PENUH, 0);

const bahanKelopak = buatBahanBulu({
  warnaKering: WARNA.kering,
  panjang: 0.09,
  kerapatan: 20,
});
const bahanBiji = buatBahanBulu({
  warna: WARNA.biji,
  warnaKering: WARNA.biji,
  panjang: 0.08,
  kerapatan: 24,
});
const bahanDaun = buatBahanBulu({
  warna: WARNA.daun,
  warnaKering: WARNA.daunKering,
  panjang: 0.1,
  kerapatan: 18,
});
const bahanTangkai = buatBahanBulu({
  warna: WARNA.tangkai,
  warnaKering: WARNA.daunKering,
  panjang: 0.05,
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

function Lengan() {
  return (
    <>
      {lapisLengan.map((lapis, i) => (
        <mesh key={i} geometry={lapis} castShadow receiveShadow>
          <meshStandardMaterial color={WARNA.lengan} roughness={0.6} />
        </mesh>
      ))}
      {TINGGI_JEPITAN.map((tinggi) => (
        <mesh
          key={tinggi}
          position={[GESER_LENGAN, tinggi, -0.04]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 0.34, UKURAN.lengan.tebal + 0.2]} />
          <meshStandardMaterial color={WARNA.lengan} roughness={0.6} />
        </mesh>
      ))}
    </>
  );
}

type Props = { sudut: number; lampu: boolean; gerakMinimal: boolean };

export function Tanaman({ sudut, lampu, gerakMinimal }: Props) {
  const lengan = useRef<Group>(null);
  const kepala = useRef<Group>(null);
  const wajah = useRef<Group>(null);
  const ketiakDaun = useRef<Group>(null);

  // Bunga selalu masuk dari keadaan layu, lalu bangun ke sudut yang sebenarnya.
  const sentil = usePegas(
    sudut,
    { awal: SUDUT_PENUH, gerakMinimal },
    (derajat, laju) => {
      if (
        !lengan.current ||
        !kepala.current ||
        !wajah.current ||
        !ketiakDaun.current
      )
        return;
      const { ujung, ketiak, rebah, layu } = bentuk(derajat, laju);
      lengan.current.rotation.x = rebah;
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
      <group ref={lengan}>
        <Lengan />
      </group>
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
          <Berbulu kulit={biji} bahan={bahanBiji} />
          <mesh geometry={isiBiji}>
            <meshStandardMaterial color={WARNA.biji} roughness={1} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
