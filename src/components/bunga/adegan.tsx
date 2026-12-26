import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { NeutralToneMapping } from "three";
import { KepalaBunga } from "./kepala";
import { TINGGI_SIKU, UKURAN, WARNA } from "./ukuran";

const PUSAT = [0, 14.2, 0] as const;
const KAMERA = [0, 19, 84] as const;
const PUTAR_MAKS = 0.6;

function Cahaya({ lampu }: { lampu: boolean }) {
  return (
    <>
      <hemisphereLight args={["#fff6e0", "#a9a27c", lampu ? 1.75 : 1.15]} />
      <directionalLight
        position={[8, 42, 26]}
        color={lampu ? "#ffe6b8" : "#b9d3cb"}
        intensity={lampu ? 3.3 : 0.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={26}
        shadow-camera-bottom={-20}
        shadow-camera-far={90}
        shadow-bias={-0.002}
        shadow-normalBias={0.12}
      />
      <directionalLight position={[-22, 12, 40]} intensity={lampu ? 1.1 : 0.7} />
    </>
  );
}

function Dudukan() {
  const { pot, tiang, servo } = UKURAN;
  return (
    <>
      <mesh position-y={pot.tinggi / 2} castShadow receiveShadow>
        <cylinderGeometry args={[pot.jariAtas, pot.jariBawah, pot.tinggi, 48]} />
        <meshStandardMaterial color={WARNA.pot} roughness={0.85} />
      </mesh>
      <mesh position-y={pot.tinggi - 0.35} receiveShadow>
        <cylinderGeometry args={[pot.jariAtas + 0.3, pot.jariAtas + 0.3, 1.1, 48]} />
        <meshStandardMaterial color={WARNA.pot} roughness={0.85} />
      </mesh>
      <mesh position-y={pot.tinggi + 0.21} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[pot.jariAtas - 0.15, 48]} />
        <meshStandardMaterial color={WARNA.biji} roughness={1} />
      </mesh>
      <mesh position-y={pot.tinggi + tiang.tinggi / 2} castShadow receiveShadow>
        <cylinderGeometry args={[tiang.jari, tiang.jari, tiang.tinggi, 16]} />
        <meshStandardMaterial color={WARNA.tangkai} roughness={0.9} />
      </mesh>
      <mesh position={[-servo.lebar / 2 - 0.35, TINGGI_SIKU - 0.4, 0]} castShadow>
        <boxGeometry args={[servo.lebar, servo.tinggi, servo.tebal]} />
        <meshStandardMaterial color={WARNA.pot} roughness={0.7} />
      </mesh>
      <mesh position-y={TINGGI_SIKU} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.9, 24]} />
        <meshStandardMaterial color={WARNA.tangkai} roughness={0.7} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <shadowMaterial opacity={0.28} />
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
      camera={{ position: KAMERA, fov: 20.5 }}
    >
      <Cahaya lampu={lampu} />
      <group rotation-y={-0.62} position-x={2.5}>
        <Dudukan />
        <KepalaBunga sudut={sudut} gerakMinimal={gerakMinimal} />
      </group>
      <OrbitControls
        target={PUSAT}
        enableZoom={false}
        enablePan={false}
        minAzimuthAngle={-PUTAR_MAKS}
        maxAzimuthAngle={PUTAR_MAKS}
        minPolarAngle={1.51}
        maxPolarAngle={1.51}
      />
    </Canvas>
  );
}
