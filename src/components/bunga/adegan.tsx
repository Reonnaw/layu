import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { type Group, MathUtils, NeutralToneMapping } from "three";
import { cangkir, kabel, pot, tutup } from "./geometri";
import { Lampu } from "./lampu";
import { Tanaman } from "./tanaman";
import { ARAH_HADAP, TINGGI_TUTUP, UKURAN, WARNA } from "./ukuran";

// Tepi meja di CSS dan pusat lingkaran cahaya di globals.css mengikuti kamera ini.
// Kameranya sedikit dari atas supaya tutup dan celah lengannya terlihat.
const PUSAT = [0, 13, 0] as const;
const KAMERA = [0, 33, 81.6] as const;
const SUDUT_PANDANG = 21.6;
const KETINGGIAN = 1.33;
// Ke satu sisi lebih sempit, karena kabelnya akan tampak melewati tepi meja.
const PUTAR = { kiri: -0.6, kanan: 0.2, gulir: -0.25 };
// Bayangan berhenti di garis meja, tidak naik ke dinding.
const TEPI_MEJA = -13;

const SEKRUP = [
  [5.1, -3],
  [-5.1, 3],
] as const;
const LETAK_SENSOR_CAHAYA = [0.6, -5.3] as const;

function Dudukan() {
  const { pot: ukuranPot, tutup: ukuranTutup, pir } = UKURAN;
  const jariDiPir = MathUtils.lerp(
    ukuranPot.jariBawah,
    ukuranPot.jariAtas - 0.4,
    pir.tinggi / (ukuranPot.tinggi - ukuranPot.bibir),
  );
  const [sensorX, sensorZ] = LETAK_SENSOR_CAHAYA;
  return (
    <>
      <mesh geometry={pot} castShadow receiveShadow>
        <meshStandardMaterial color={WARNA.pot} roughness={0.5} />
      </mesh>
      <mesh
        position={[0, pir.tinggi, jariDiPir - 0.1]}
        scale-z={0.85}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[pir.jari, 32, 24]} />
        <meshStandardMaterial color={WARNA.pir} roughness={0.35} />
      </mesh>

      <group position-y={TINGGI_TUTUP}>
        <mesh geometry={tutup} receiveShadow>
          <meshStandardMaterial color={WARNA.tutup} roughness={0.85} />
        </mesh>
        <mesh position-y={-ukuranTutup.tebal} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[ukuranPot.jariAtas - 0.35, 48]} />
          <meshStandardMaterial color={WARNA.celah} roughness={1} />
        </mesh>
        {SEKRUP.map(([x, z]) => (
          <mesh key={x} position={[x, 0.03, z]} receiveShadow>
            <cylinderGeometry args={[0.24, 0.27, 0.08, 20]} />
            <meshStandardMaterial color={WARNA.pot} roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[sensorX, 0.02, sensorZ]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.34, 24]} />
          <meshStandardMaterial color={WARNA.celah} roughness={1} />
        </mesh>
        <mesh position={[sensorX, 0.03, sensorZ]}>
          <cylinderGeometry args={[0.24, 0.24, 0.06, 20]} />
          <meshStandardMaterial color={WARNA.sensorCahaya} roughness={0.5} />
        </mesh>
      </group>
    </>
  );
}

function Kabel() {
  return (
    <>
      <mesh position={[-6.6, 6.2, 1.55]} rotation-y={0.23} castShadow>
        <boxGeometry args={[0.8, 1, 1]} />
        <meshStandardMaterial color={WARNA.kabel} roughness={0.6} />
      </mesh>
      <mesh geometry={kabel} castShadow receiveShadow>
        <meshStandardMaterial color={WARNA.kabel} roughness={0.55} />
      </mesh>
    </>
  );
}

const BUKU = [
  { warna: WARNA.tali, ukuran: [6.4, 0.95, 4.6], putar: 0.12 },
  { warna: WARNA.lampu, ukuran: [5.9, 0.7, 4.3], putar: -0.1 },
  { warna: WARNA.pangkalTua, ukuran: [5.2, 0.85, 3.9], putar: 0.2 },
] as const;

function Barang() {
  const alas = BUKU.map((_, i) =>
    BUKU.slice(0, i).reduce((tinggi, { ukuran }) => tinggi + ukuran[1], 0),
  );
  const puncak = alas[BUKU.length - 1] + BUKU[BUKU.length - 1].ukuran[1];
  return (
    <group position={[13, 0, -4.5]}>
      {BUKU.map(({ warna, ukuran: [lebar, tebal, dalam], putar }, i) => (
        <group key={warna} position-y={alas[i] + tebal / 2} rotation-y={putar}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[lebar, tebal, dalam]} />
            <meshStandardMaterial color={warna} roughness={0.8} />
          </mesh>
          {/* Lembar kertasnya menyembul sedikit di sisi yang menghadap pembaca. */}
          <mesh position={[0.06, 0, 0.03]} receiveShadow>
            <boxGeometry args={[lebar - 0.02, tebal - 0.24, dalam]} />
            <meshStandardMaterial color={WARNA.halaman} roughness={1} />
          </mesh>
        </group>
      ))}
      <group position={[-0.3, puncak, 0.1]} rotation-y={-0.5}>
        <mesh geometry={cangkir} castShadow receiveShadow>
          <meshStandardMaterial color={WARNA.pot} roughness={0.4} />
        </mesh>
        <mesh position-y={2.2} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.34, 32]} />
          <meshStandardMaterial color={WARNA.kopi} roughness={0.3} />
        </mesh>
        <mesh position={[1.55, 1.4, 0]} castShadow>
          <torusGeometry args={[0.66, 0.16, 12, 32]} />
          <meshStandardMaterial color={WARNA.pot} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

// Letak bunga di layar diatur --pusat di globals.css, sama dengan latar di belakangnya.
function Bingkai() {
  const { camera, gl, size, invalidate } = useThree();
  useLayoutEffect(() => {
    const pusat = parseFloat(
      getComputedStyle(gl.domElement).getPropertyValue("--pusat"),
    );
    if (!("setViewOffset" in camera)) return;
    const { width, height } = size;
    const geser = (0.5 - pusat / 100) * width;
    camera.setViewOffset(width, height, geser, 0, width, height);
    invalidate();
  }, [camera, gl, size, invalidate]);
  return null;
}

// Seluruh meja berputar sedikit saat halaman digulir, jadi alatnya terlihat dari sisi lain.
function Putaran({
  gerakMinimal,
  children,
}: {
  gerakMinimal: boolean;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const putar = () => {
      const maju = gerakMinimal ? 0 : Math.min(1, scrollY / innerHeight);
      const sudut = maju * PUTAR.gulir;
      if (!ref.current || ref.current.rotation.y === sudut) return;
      ref.current.rotation.y = sudut;
      invalidate();
    };
    putar();
    addEventListener("scroll", putar, { passive: true });
    return () => removeEventListener("scroll", putar);
  }, [gerakMinimal, invalidate]);
  return <group ref={ref}>{children}</group>;
}

type Props = { sudut: number; lampu: boolean; gerakMinimal: boolean };

export default function Adegan({ sudut, lampu, gerakMinimal }: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1.5, 1.75]}
      shadows="percentage"
      gl={{ toneMapping: NeutralToneMapping }}
      camera={{ position: KAMERA, fov: SUDUT_PANDANG }}
    >
      <mesh position-z={TEPI_MEJA + 45} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <shadowMaterial color={WARNA.biji} opacity={0.32} />
      </mesh>
      <Bingkai />
      <Putaran gerakMinimal={gerakMinimal}>
        <Lampu menyala={lampu} gerakMinimal={gerakMinimal} />
        <Kabel />
        <Barang />
        <group rotation-y={ARAH_HADAP}>
          <Dudukan />
          <Tanaman sudut={sudut} lampu={lampu} gerakMinimal={gerakMinimal} />
        </group>
      </Putaran>
      <OrbitControls
        target={PUSAT}
        enableZoom={false}
        enablePan={false}
        minAzimuthAngle={PUTAR.kiri}
        maxAzimuthAngle={PUTAR.kanan}
        minPolarAngle={KETINGGIAN}
        maxPolarAngle={KETINGGIAN}
      />
    </Canvas>
  );
}
