import { BufferAttribute, BufferGeometry, Color, MathUtils } from "three";
import { UKURAN, WARNA } from "./ukuran";

const HELAI_PER_LAPIS = 8;
const RUAS = 20;
const KELILING = 18;
const TITIK_PER_HELAI = (RUAS + 1) * KELILING;

type Lapis = {
  dari: number;
  sampai: number;
  lebar: number;
  angkat: number;
  maju: number;
};

const DEPAN: Lapis = {
  dari: 0.8,
  sampai: 3.95,
  lebar: 1.45,
  angkat: 0.4,
  maju: 0.35,
};
const BELAKANG: Lapis = {
  dari: 1,
  sampai: UKURAN.kepala.jari,
  lebar: 1.7,
  angkat: 0.12,
  maju: 0,
};

const acak = (nomor: number, benih: number) => {
  const x = Math.sin(nomor * 12.9898 + benih * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// Dibentuk tangan, jadi tidak ada dua helai yang persis sama.
const HELAI = [DEPAN, BELAKANG].flatMap((lapis, l) =>
  Array.from({ length: HELAI_PER_LAPIS }, (_, i) => {
    const nomor = l * HELAI_PER_LAPIS + i;
    return {
      ...lapis,
      nomor,
      putar:
        ((i + l * 0.5) / HELAI_PER_LAPIS) * Math.PI * 2 +
        (acak(nomor, 1) - 0.5) * 0.14,
      panjang: (lapis.sampai - lapis.dari) * (0.95 + 0.1 * acak(nomor, 2)),
      lebar: lapis.lebar * (0.94 + 0.12 * acak(nomor, 3)),
      lemas: 0.75 + 0.5 * acak(nomor, 4),
    };
  }),
);

// Lebar di pertengahan, lalu membulat ke ujung yang sedikit runcing.
const bentukTepi = (u: number) =>
  u < 0.55
    ? 0.5 + 0.5 * Math.sin((u / 0.55) * (Math.PI / 2))
    : (1 - ((u - 0.55) / 0.45) ** 2) ** 0.7;

function buatKerangka() {
  const banyak = HELAI.length * TITIK_PER_HELAI;
  const uv = new Float32Array(banyak * 2);
  const lintang = new Float32Array(banyak);
  const warna = new Float32Array(banyak * 3);
  const segitiga: number[] = [];
  const tua = new Color(WARNA.pangkalTua);
  const pangkal = new Color(WARNA.pangkal);
  const kuning = new Color(WARNA.kelopak);
  const terang = new Color(WARNA.kelopakTerang);
  const c = new Color();

  HELAI.forEach(({ dari, panjang, lebar, nomor }, h) => {
    for (let i = 0; i <= RUAS; i++) {
      const u = i / RUAS;
      for (let j = 0; j < KELILING; j++) {
        const n = h * TITIK_PER_HELAI + i * KELILING + j;
        const v = Math.cos((j / KELILING) * Math.PI * 2);
        uv[n * 2] = v * lebar * bentukTepi(u) + nomor * 5.3;
        uv[n * 2 + 1] = u * panjang;
        lintang[n] = v;

        const serat = 0.35 * Math.sin(v * 9 + nomor * 2.4);
        const jarak = dari + u * panjang + serat;
        c.copy(tua)
          .lerp(pangkal, MathUtils.smoothstep(jarak, 1.6, 2.7))
          .lerp(kuning, MathUtils.smoothstep(jarak, 2.4, 3.7))
          .lerp(terang, MathUtils.smoothstep(u, 0.55, 1) * v * v * 0.8);
        c.toArray(warna, n * 3);

        if (i === RUAS) continue;
        const kanan = h * TITIK_PER_HELAI + i * KELILING + ((j + 1) % KELILING);
        segitiga.push(n, n + KELILING, kanan);
        segitiga.push(kanan, n + KELILING, kanan + KELILING);
      }
    }
  });

  const kerangka = new BufferGeometry();
  kerangka.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(banyak * 3), 3),
  );
  kerangka.setAttribute("uv", new BufferAttribute(uv, 2));
  kerangka.setAttribute("lintang", new BufferAttribute(lintang, 1));
  kerangka.setAttribute("color", new BufferAttribute(warna, 3));
  kerangka.setIndex(segitiga);
  return kerangka;
}

export const kelopak = buatKerangka();

// Tiap helai ditarik gravitasi menurut arah tumbuhnya, jadi saat kepala terkulai
// kelopaknya ikut menggantung. Kibas adalah sisa gerak kepala yang menyusul di ujungnya.
export function lemaskanKelopak(
  layu: number,
  arahKepala: number,
  kibas: number,
) {
  const posisi = kelopak.getAttribute("position");
  const lemah = Math.max(0, layu) ** 1.3;
  const tarikDepan = Math.sin(arahKepala);
  const tarikBawah = Math.cos(arahKepala);

  HELAI.forEach((helai, h) => {
    const sin = Math.sin(helai.putar);
    const cos = Math.cos(helai.putar);
    const ruas = helai.panjang / RUAS;
    let maju = helai.dari;
    let geser = 0;
    let naik = helai.maju;

    for (let i = 0; i <= RUAS; i++) {
      const u = i / RUAS;
      const angkat =
        helai.angkat * (1 - 1.3 * u) +
        kibas * u +
        lemah * helai.lemas * (1.25 * tarikDepan * u ** 0.8 + 0.5 * u * u);
      const belok = lemah * helai.lemas * 0.9 * tarikBawah * sin * u;
      if (i > 0) {
        maju += Math.cos(angkat) * Math.cos(belok) * ruas;
        geser += Math.cos(angkat) * Math.sin(belok) * ruas;
        naik += Math.sin(angkat) * ruas;
      }

      const tepi = bentukTepi(u);
      const setengah = helai.lebar * tepi * (1 - 0.32 * lemah);
      const tebal = 0.24 * Math.min(1, tepi * 1.25);
      for (let j = 0; j < KELILING; j++) {
        const putar = (j / KELILING) * Math.PI * 2;
        const v = Math.cos(putar);
        const muka = Math.sin(putar);
        const gulung = (1.1 * lemah - 0.22) * v * v * setengah;
        const kerut = 0.14 * lemah * Math.sin(u * 11 + helai.nomor * 3 + v * 2);
        const x = v * setengah + geser;
        const z =
          tebal * muka * (muka > 0 ? 1 : 0.55) + (gulung + kerut) * tepi;
        // Sumbu lebar dan tebal ikut miring bersama lengkung helainya.
        const y = maju - Math.sin(angkat) * z;
        posisi.setXYZ(
          h * TITIK_PER_HELAI + i * KELILING + j,
          sin * y + cos * x,
          cos * y - sin * x,
          naik + Math.cos(angkat) * z,
        );
      }
    }
  });
  posisi.needsUpdate = true;
  kelopak.computeVertexNormals();
}
