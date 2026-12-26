import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { NeutralToneMapping } from "three";
import { pot } from "./geometri";
import { KepalaBunga } from "./kepala";
import { Lampu } from "./lampu";
import { TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

// Tepi meja di CSS dan pusat lingkaran cahaya di globals.css mengikuti kamera ini.
const PUSAT = [0, 14.2, 0] as const;
const KAMERA = [0, 19.3, 84] as const;
const SUDUT_PANDANG = 24.2;
const KETINGGIAN = 1.51;
const PUTAR_MAKS = 0.6;
// Bayangan berhenti di garis meja, tidak naik ke dinding.
const TEPI_MEJA = -17;

function Dudukan() {
  const { tinggi, jariAtas } = UKURAN.pot;
  const { tiang, servo } = UKURAN;
  return (
    <>
      <mesh geometry={pot} castShadow receiveShadow>
        <meshStandardMaterial color={WARNA.pot} roughness={0.45} />
      </mesh>
      <mesh position-y={tinggi - 0.5} scale-y={0.12} receiveShadow>
        <sphereGeometry args={[jariAtas - 0.3, 40, 16]} />
        <meshStandardMaterial color={WARNA.tanah} roughness={1} />
      </mesh>
      <mesh
        position-y={tinggi + tiang.tinggi / 2 - 0.3}
        castShadow
        receiveShadow
      >
        <cylinderGeometry
          args={[tiang.jari, tiang.jari, tiang.tinggi + 0.6, 16]}
        />
        <meshStandardMaterial color={WARNA.tangkai} roughness={0.9} />
      </mesh>
      <mesh
        position={[-servo.lebar / 2 - 0.3, TINGGI_SIKU - 0.4, 0]}
        castShadow
      >
        <boxGeometry args={[servo.lebar, servo.tinggi, servo.tebal]} />
        <meshStandardMaterial color={WARNA.servo} roughness={0.5} />
      </mesh>
      <mesh position-y={TINGGI_SIKU} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.9, 24]} />
        <meshStandardMaterial color={WARNA.tangkai} roughness={0.7} />
      </mesh>
    </>
  );
}

type Props = { sudut: number; lampu: boolean; gerakMinimal: boolean };

export default function Adegan({ sudut, lampu, gerakMinimal }: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      shadows="percentage"
      gl={{ toneMapping: NeutralToneMapping }}
      camera={{ position: KAMERA, fov: SUDUT_PANDANG }}
    >
      <mesh position-z={TEPI_MEJA + 45} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <shadowMaterial color={WARNA.biji} opacity={0.32} />
      </mesh>
      <Lampu menyala={lampu} gerakMinimal={gerakMinimal} />
      <group rotation-y={-0.62}>
        <Dudukan />
        <KepalaBunga sudut={sudut} lampu={lampu} gerakMinimal={gerakMinimal} />
      </group>
      <OrbitControls
        target={PUSAT}
        enableZoom={false}
        enablePan={false}
        minAzimuthAngle={-PUTAR_MAKS}
        maxAzimuthAngle={PUTAR_MAKS}
        minPolarAngle={KETINGGIAN}
        maxPolarAngle={KETINGGIAN}
      />
    </Canvas>
  );
}
