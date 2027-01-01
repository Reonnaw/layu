import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { MathUtils, NeutralToneMapping } from "three";
import { kabel, pot, tutup } from "./geometri";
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
const PUTAR = { kiri: -0.6, kanan: 0.2 };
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
      <Lampu menyala={lampu} gerakMinimal={gerakMinimal} />
      <Kabel />
      <group rotation-y={ARAH_HADAP}>
        <Dudukan />
        <Tanaman sudut={sudut} lampu={lampu} gerakMinimal={gerakMinimal} />
      </group>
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
