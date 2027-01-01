import {
  BufferAttribute,
  CatmullRomCurve3,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Shape,
  SphereGeometry,
  SplineCurve,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { buatTabung, isiTabung } from "./tabung";
import { UKURAN } from "./ukuran";

// Bulu butuh koordinat dalam sentimeter, bukan 0 sampai 1 seperti bawaan bola.
function bola(jari: number, pipih: number) {
  const bentuk = new SphereGeometry(jari, 40, 24).scale(1, 1, pipih);
  const { array, count } = bentuk.getAttribute("position");
  const uv = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    uv[i * 2] = array[i * 3];
    uv[i * 2 + 1] = array[i * 3 + 1];
  }
  return bentuk.setAttribute("uv", new BufferAttribute(uv, 2));
}

export const dasarKepala = bola(1.25, 0.4).translate(0, 0, -0.3);

// Biji dari satu kawat yang digulung dari tengah ke tepi, sedikit menggembung.
function gulungBiji() {
  const jariKawat = 0.15;
  const lilitan = 5;
  const ruas = lilitan * 26;
  const tepi = UKURAN.kepala.jariBiji - jariKawat;
  const garis = Array.from({ length: ruas + 1 }, (_, i) => {
    const s = i / ruas;
    const jari = tepi * s;
    const putar = s * lilitan * Math.PI * 2;
    return new Vector3(
      Math.cos(putar) * jari,
      Math.sin(putar) * jari,
      0.75 + 0.7 * Math.sqrt(1 - 0.85 * s * s),
    );
  });
  const gulungan = buatTabung(ruas, Math.PI * tepi * lilitan, jariKawat);
  // Ujung luarnya menipis supaya menyatu dengan lilitan sebelumnya.
  isiTabung(
    gulungan,
    garis,
    new Vector3(0, 0, 1),
    (s) => jariKawat * Math.min(1, (1 - s) * 8),
  );
  return gulungan;
}
export const biji = gulungBiji();
// Mengisi sela gulungan supaya kelopak di belakangnya tidak mengintip.
export const isiBiji = bola(UKURAN.kepala.jariBiji - 0.15, 0.45).translate(
  0,
  0,
  0.65,
);

const titikProfil = (profil: [number, number][]) =>
  profil.map(([x, y]) => new Vector2(x, y));

const { tinggi, jariAtas, jariBawah, bibir } = UKURAN.pot;
const bawahBibir = tinggi - bibir;
export const pot = new LatheGeometry(
  titikProfil([
    [0, 0],
    [jariBawah - 0.3, 0],
    [jariBawah - 0.08, 0.08],
    [jariBawah, 0.28],
    [jariAtas - 0.4, bawahBibir],
    [jariAtas - 0.39, bawahBibir + 0.01],
    [jariAtas - 0.08, bawahBibir + 0.02],
    [jariAtas - 0.03, bawahBibir + 0.08],
    [jariAtas, tinggi - 0.1],
    [jariAtas - 0.04, tinggi - 0.02],
    [jariAtas - 0.1, tinggi],
    [jariAtas - 0.24, tinggi],
    [jariAtas - 0.3, tinggi - 0.05],
    [jariAtas - 0.3, tinggi - 1],
  ]),
  96,
);

const { celah } = UKURAN;
// Kawat tangkai tepat di poros pot, jadi badan lengan dan celahnya bergeser ke samping.
export const GESER_LENGAN = 0.22;

function buatTutup() {
  const bentuk = new Shape().absarc(0, 0, jariAtas - 0.28, 0, Math.PI * 2);
  const kiri = GESER_LENGAN - celah.lebar / 2;
  const kanan = GESER_LENGAN + celah.lebar / 2;
  // Sumbu tegak bentuk ini menjadi arah belakang setelah direbahkan.
  bentuk.holes.push(
    new Path().setFromPoints(
      titikProfil([
        [kiri, -celah.belakang],
        [kiri, -celah.depan],
        [kanan, -celah.depan],
        [kanan, -celah.belakang],
      ]),
    ),
  );
  return new ExtrudeGeometry(bentuk, {
    depth: UKURAN.tutup.tebal,
    bevelEnabled: false,
    curveSegments: 72,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, -UKURAN.tutup.tebal, 0);
}
export const tutup = buatTutup();

// Tampak samping lengan: tegak di atas, condong ke depan di bawah, lalu kakinya masuk celah.
function sisiLengan(beralur: boolean) {
  const { panjang, tebal, jepit } = UKURAN.lengan;
  const { poros } = UKURAN.tutup;
  const r = tebal / 2;
  const puncak = panjang - r;
  const alur = UKURAN.tangkai.jari + 0.08;
  const bentuk = new Shape()
    .moveTo(-r, poros + 2.2)
    .lineTo(0.55 - r, poros - 0.6)
    .lineTo(celah.depan - 0.3, poros - 0.6)
    .lineTo(celah.depan - 0.3, poros)
    .lineTo(0.6 + r, poros + 0.08)
    .lineTo(r, poros + 2.2)
    .lineTo(r, puncak);
  if (!beralur) return bentuk.absarc(0, puncak, r, 0, Math.PI);
  const buka = Math.acos(alur / r);
  return bentuk
    .absarc(0, puncak, r, 0, buka)
    .lineTo(alur, panjang - jepit)
    .lineTo(-alur, panjang - jepit)
    .lineTo(-alur, puncak + Math.sin(buka) * r)
    .absarc(0, puncak, r, Math.PI - buka, Math.PI);
}

const tebalkan = (bentuk: Shape, dari: number, sampai: number) =>
  new ExtrudeGeometry(bentuk, { depth: sampai - dari, bevelEnabled: false })
    .rotateY(-Math.PI / 2)
    .translate(sampai, 0, 0);

// Alur kawatnya terbuka di satu sisi, jadi lengan disusun dari dua lapis.
export const lapisLengan = [
  tebalkan(sisiLengan(true), -0.2, 0.2),
  tebalkan(sisiLengan(false), 0.2, 0.64),
];

// Dibuat jauh lebih panjang daripada layar supaya ujungnya tidak pernah terlihat.
export const kabel = new TubeGeometry(
  new CatmullRomCurve3(
    [
      [-6.8, 6.2, 1.6],
      [-8.6, 5.9, 1.9],
      [-9.9, 4.7, 2.2],
      [-11, 1.7, 2.6],
      [-12.6, 0.3, 3],
      [-18, 0.18, 4],
      [-34, 0.18, 7.5],
      [-70, 0.18, 19],
    ].map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    "centripetal",
  ),
  160,
  0.17,
  10,
);

export const cangkir = new LatheGeometry(
  titikProfil([
    [0, 0],
    [1.05, 0],
    [1.25, 0.12],
    [1.45, 1.2],
    [1.5, 2.6],
    [1.44, 2.66],
    [1.36, 2.6],
    [1.3, 1.2],
  ]),
  48,
);

const lengkungKap = new SplineCurve(
  titikProfil([
    [3.6, 0],
    [3.5, 0.75],
    [2.85, 1.75],
    [1.7, 2.45],
    [0.65, 2.8],
    [0.5, 3.6],
  ]),
);
export const kapLampu = new LatheGeometry(lengkungKap.getPoints(28), 64);
