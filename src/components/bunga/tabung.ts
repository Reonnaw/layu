import { BufferAttribute, BufferGeometry, Vector3 } from "three";

const KELILING = 12;

export function buatTabung(ruas: number, panjang: number, jari: number) {
  const banyak = (ruas + 1) * (KELILING + 1);
  const uv = new Float32Array(banyak * 2);
  const segitiga: number[] = [];
  for (let i = 0; i <= ruas; i++) {
    for (let j = 0; j <= KELILING; j++) {
      const a = i * (KELILING + 1) + j;
      uv[a * 2] = (j / KELILING) * Math.PI * 2 * jari;
      uv[a * 2 + 1] = (i / ruas) * panjang;
      if (i === ruas || j === KELILING) continue;
      const b = a + KELILING + 1;
      segitiga.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const tabung = new BufferGeometry();
  for (const nama of ["position", "normal"]) {
    tabung.setAttribute(
      nama,
      new BufferAttribute(new Float32Array(banyak * 3), 3),
    );
  }
  tabung.setAttribute("uv", new BufferAttribute(uv, 2));
  tabung.setIndex(segitiga);
  return tabung;
}

const singgung = new Vector3();
const samping = new Vector3();
const keluar = new Vector3();

// Garis tengahnya selalu datar di satu bidang, dan poros adalah arah tegak lurus bidang itu.
export function isiTabung(
  tabung: BufferGeometry,
  garis: Vector3[],
  poros: Vector3,
  jari: (s: number) => number,
) {
  const posisi = tabung.getAttribute("position");
  const normal = tabung.getAttribute("normal");
  const ruas = garis.length - 1;
  garis.forEach((titik, i) => {
    singgung
      .subVectors(garis[Math.min(i + 1, ruas)], garis[Math.max(i - 1, 0)])
      .normalize();
    samping.crossVectors(singgung, poros);
    const r = jari(i / ruas);
    for (let j = 0; j <= KELILING; j++) {
      const putar = (j / KELILING) * Math.PI * 2;
      const n = i * (KELILING + 1) + j;
      keluar
        .copy(samping)
        .multiplyScalar(Math.cos(putar))
        .addScaledVector(poros, Math.sin(putar));
      normal.setXYZ(n, keluar.x, keluar.y, keluar.z);
      keluar.multiplyScalar(r).add(titik);
      posisi.setXYZ(n, keluar.x, keluar.y, keluar.z);
    }
  });
  posisi.needsUpdate = true;
  normal.needsUpdate = true;
}
