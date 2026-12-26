import {
  type BufferGeometry,
  Color,
  ConeGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

// Tanpa warna, tiap helai mengikuti warna permukaan di titik tumbuhnya.
type Bulu = {
  permukaan: BufferGeometry;
  jumlah: number;
  panjang: number;
  warna?: string;
};

export function buatBulu({ permukaan, jumlah, panjang, warna }: Bulu) {
  const helai = new ConeGeometry(0.026, panjang, 3, 1, true).translate(
    0,
    panjang / 2,
    0,
  );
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
    arah.addScaledVector(acak.random().subScalar(0.5), 0.95).normalize();
    boneka.position.copy(titik);
    boneka.quaternion.setFromUnitVectors(atas, arah);
    boneka.scale.setScalar(MathUtils.randFloat(0.7, 1.3));
    boneka.updateMatrix();
    bulu.setMatrixAt(i, boneka.matrix);
    bulu.setColorAt(
      i,
      helaian.copy(c).multiplyScalar(MathUtils.randFloat(0.95, 1.5)),
    );
  }
  return bulu;
}
