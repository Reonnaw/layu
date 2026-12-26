import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { UKURAN, WARNA } from "./ukuran";

const HELAI_PER_LAPIS = 8;
const RUAS_PANJANG = 22;
const RUAS_LEBAR = 12;

type Lapis = { dari: number; sampai: number; lebar: number; angkat: number; maju: number };

const DEPAN: Lapis = { dari: 0.9, sampai: 4.1, lebar: 1.35, angkat: 0.34, maju: 0.35 };
const BELAKANG: Lapis = { dari: 1.1, sampai: UKURAN.kepala.jari, lebar: 1.75, angkat: 0.12, maju: 0 };

function buatHelai({ dari, sampai, lebar, angkat, maju }: Lapis, nomor: number) {
  const pangkal = new Color(WARNA.pangkal);
  const kelopak = new Color(WARNA.kelopak);
  const terang = new Color(WARNA.kelopakTerang);
  const posisi: number[] = [];
  const warna: number[] = [];
  const segitiga: number[] = [];

  for (let i = 0; i <= RUAS_PANJANG; i++) {
    // Ruas dirapatkan ke ujung, tempat lebarnya berubah paling cepat.
    const u = 1 - (1 - i / RUAS_PANJANG) ** 1.8;
    // Pangkat 0,7 membuat ujung bulat dengan sedikit runcing.
    const setengah = lebar * (1 - u) ** 0.7 * (0.42 + 1.9 * u);
    for (let j = 0; j <= RUAS_LEBAR; j++) {
      const v = (j / RUAS_LEBAR) * 2 - 1;
      const cembung = 0.42 * (1 - v * v) * Math.sin(Math.PI * u);
      const lipatan = -0.2 * Math.exp(-v * v * 30) * Math.sin(Math.PI * u);
      const panjang = u * (sampai - dari);
      posisi.push(
        v * setengah,
        dari + panjang,
        maju + panjang * angkat + cembung + lipatan - 0.5 * u ** 3,
      );
      const serat = 0.15 * Math.sin(v * 11 + nomor * 2.4);
      const naik = MathUtils.smoothstep(u + serat, 0.22, 0.68);
      const c = pangkal.clone().lerp(kelopak, naik).lerp(terang, naik * (0.35 + 0.65 * v * v));
      warna.push(c.r, c.g, c.b);
      if (i < RUAS_PANJANG && j < RUAS_LEBAR) {
        const a = i * (RUAS_LEBAR + 1) + j;
        const b = a + RUAS_LEBAR + 1;
        segitiga.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }

  const helai = new BufferGeometry();
  helai.setAttribute("position", new BufferAttribute(new Float32Array(posisi), 3));
  helai.setAttribute("color", new BufferAttribute(new Float32Array(warna), 3));
  helai.setIndex(segitiga);
  helai.computeVertexNormals();
  return helai;
}

function buatLapis(lapis: Lapis, geser: number) {
  return Array.from({ length: HELAI_PER_LAPIS }, (_, i) =>
    buatHelai(lapis, i + geser).rotateZ(((i + geser) / HELAI_PER_LAPIS) * Math.PI * 2),
  );
}

export const kelopak = mergeGeometries([...buatLapis(DEPAN, 0), ...buatLapis(BELAKANG, 0.5)]);

export const kubah = new SphereGeometry(UKURAN.kepala.jariBiji, 32, 20)
  .scale(1, 1, 0.62)
  .translate(0, 0, 0.75);

const lengkungDaun = (arah: 1 | -1) =>
  new TubeGeometry(
    new CatmullRomCurve3(
      [
        [0, 0, 0],
        [1.3, 0.95, 0.1],
        [3.1, 0.75, 0.25],
        [4.5, -1.5, 0.3],
      ].map(([x, y, z]) => new Vector3(x * arah, y, z)),
    ),
    32,
    0.24,
    8,
  );

export const daun = mergeGeometries([lengkungDaun(1), lengkungDaun(-1)]).translate(
  0,
  -UKURAN.kepala.jari - 0.4,
  -0.2,
);

const { panjang, jari } = UKURAN.tangkai;
export const tangkai = mergeGeometries([
  new CylinderGeometry(jari, jari, panjang, 12).translate(0, panjang / 2, -0.35),
  // Lilitan yang lebih tebal tempat daun dan kepala menyatu dengan tangkai.
  new CylinderGeometry(jari * 2, jari * 1.4, 2.2, 12).translate(0, panjang - UKURAN.kepala.jari - 1.3, -0.35),
  new SphereGeometry(1.1, 16, 10).scale(1, 1, 0.35).translate(0, panjang, -0.2),
]);

// Tanpa warna, tiap helai mengikuti warna permukaan di titik tumbuhnya.
type Bulu = { permukaan: BufferGeometry; jumlah: number; panjang: number; warna?: string };

export function buatBulu({ permukaan, jumlah, panjang, warna }: Bulu) {
  const helai = new ConeGeometry(0.026, panjang, 3, 1, true).translate(0, panjang / 2, 0);
  // Normal searah helai membuat bulu seterang permukaannya, bukan terlihat seperti duri gelap.
  const normal = helai.getAttribute("normal");
  for (let i = 0; i < normal.count; i++) normal.setXYZ(i, 0, 1, 0);
  const bahan = new MeshStandardMaterial({ roughness: 1 });
  const bulu = new InstancedMesh(helai, bahan, jumlah);
  const pengambil = new MeshSurfaceSampler(new Mesh(permukaan)).build();

  const atas = new Vector3(0, 1, 0);
  const titik = new Vector3();
  const arah = new Vector3();
  const acak = new Vector3();
  const c = new Color(warna);
  const helaian = new Color();
  const boneka = new Object3D();
  for (let i = 0; i < jumlah; i++) {
    pengambil.sample(titik, arah, warna ? undefined : c);
    // Kelopak tipis dan terlihat dari dua sisi, jadi separuh bulunya menghadap belakang.
    if (!warna && i % 2) arah.negate();
    arah.addScaledVector(acak.random().subScalar(0.5), 1.3).normalize();
    boneka.position.copy(titik);
    boneka.quaternion.setFromUnitVectors(atas, arah);
    boneka.scale.setScalar(MathUtils.randFloat(0.7, 1.3));
    boneka.updateMatrix();
    bulu.setMatrixAt(i, boneka.matrix);
    bulu.setColorAt(i, helaian.copy(c).multiplyScalar(MathUtils.randFloat(0.8, 1.45)));
  }
  return bulu;
}
