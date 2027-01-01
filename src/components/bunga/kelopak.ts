import { BufferAttribute, BufferGeometry, Color, MathUtils } from "three";
import { UKURAN, WARNA } from "./ukuran";

const HELAI_PER_LAPIS = 12;
const RUAS = 16;
const RUAS_KAWAT = 30;
const KELILING = 7;
const JARI_KAWAT = 0.13;
// Jarak antara dua lingkar kawat yang bersebelahan, termasuk bulunya.
const SELA_KAWAT = 0.35;

type Lapis = {
  dari: number;
  sampai: number;
  angkat: number;
  maju: number;
  lingkar: number;
};

const DEPAN: Lapis = {
  dari: 0.9,
  sampai: UKURAN.kepala.jari * 0.94,
  angkat: 0.3,
  maju: 0.38,
  lingkar: 3,
};
const BELAKANG: Lapis = {
  dari: 1,
  sampai: UKURAN.kepala.jari,
  angkat: 0.1,
  maju: 0,
  lingkar: 2,
};

const acak = (nomor: number, benih: number) => {
  const x = Math.sin(nomor * 12.9898 + benih * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// Letak di helai yang masih datar: u di sepanjang helai, x ke samping. Serong dan
// sejajar adalah arah kawatnya di bidang yang sama.
type TitikKawat = { u: number; x: number; sejajar: number; serong: number };

// Satu lingkar kawat: dari pangkal ke ujung yang runcing, lalu kembali ke pangkal.
function lingkarKawat(
  panjangHelai: number,
  panjang: number,
  lebar: number,
): TitikKawat[] {
  const letak = Array.from({ length: RUAS_KAWAT + 1 }, (_, i) => {
    const s = Math.sin((i / RUAS_KAWAT) * Math.PI);
    const sisi = i < RUAS_KAWAT / 2 ? 1 : -1;
    return {
      y: s * panjang,
      x: sisi * lebar * Math.sin(Math.PI * s ** 1.25) ** 0.9,
    };
  });
  return letak.map(({ x, y }, i) => {
    const lalu = letak[Math.max(0, i - 1)];
    const lanjut = letak[Math.min(RUAS_KAWAT, i + 1)];
    const jarak = Math.hypot(lanjut.x - lalu.x, lanjut.y - lalu.y);
    return {
      u: y / panjangHelai,
      x,
      sejajar: (lanjut.y - lalu.y) / jarak,
      serong: (lanjut.x - lalu.x) / jarak,
    };
  });
}

// Dibentuk tangan, jadi tidak ada dua helai yang persis sama.
const HELAI = [DEPAN, BELAKANG].flatMap((lapis, l) =>
  Array.from({ length: HELAI_PER_LAPIS }, (_, i) => {
    const nomor = l * HELAI_PER_LAPIS + i;
    const panjang = (lapis.sampai - lapis.dari) * (0.97 + 0.06 * acak(nomor, 2));
    const lebar = 0.72 * (0.95 + 0.1 * acak(nomor, 3));
    return {
      ...lapis,
      nomor,
      panjang,
      lebar,
      // Helai yang bersebelahan bergantian maju supaya tepinya tidak saling menembus.
      maju: lapis.maju + (i % 2) * 0.14,
      putar:
        ((i + l * 0.5) / HELAI_PER_LAPIS) * Math.PI * 2 +
        (acak(nomor, 1) - 0.5) * 0.08,
      lemas: 0.75 + 0.5 * acak(nomor, 4),
      kawat: Array.from({ length: lapis.lingkar }, (_, k) =>
        lingkarKawat(
          panjang,
          panjang - k * SELA_KAWAT * 1.5,
          Math.max(0.1, lebar - k * SELA_KAWAT),
        ),
      ),
    };
  }),
);

const CINCIN = Array.from({ length: KELILING + 1 }, (_, j) => {
  const putar = (j / KELILING) * Math.PI * 2;
  return { samping: Math.cos(putar), muka: Math.sin(putar) };
});

function buatKerangka() {
  const uv: number[] = [];
  const warna: number[] = [];
  const segitiga: number[] = [];
  const tua = new Color(WARNA.pangkalTua);
  const pangkal = new Color(WARNA.pangkal);
  const kuning = new Color(WARNA.kelopak);
  const c = new Color();

  for (const { dari, panjang, nomor, kawat } of HELAI) {
    kawat.forEach((lingkar, k) => {
      let sepanjang = nomor * 5.3 + k * 11.7;
      lingkar.forEach(({ u, x }, i) => {
        if (i > 0) {
          const lalu = lingkar[i - 1];
          sepanjang += Math.hypot(x - lalu.x, (u - lalu.u) * panjang);
        }
        const jarak = dari + u * panjang;
        c.copy(tua)
          .lerp(pangkal, MathUtils.smoothstep(jarak, 1.3, 1.9))
          .lerp(kuning, MathUtils.smoothstep(jarak, 1.7, 3));
        for (let j = 0; j <= KELILING; j++) {
          const a = uv.length / 2;
          uv.push((j / KELILING) * Math.PI * 2 * JARI_KAWAT, sepanjang);
          warna.push(c.r, c.g, c.b);
          if (i === RUAS_KAWAT || j === KELILING) continue;
          const b = a + KELILING + 1;
          segitiga.push(a, b, a + 1, a + 1, b, b + 1);
        }
      });
    });
  }

  const kerangka = new BufferGeometry();
  const banyak = uv.length / 2;
  for (const nama of ["position", "normal"]) {
    kerangka.setAttribute(
      nama,
      new BufferAttribute(new Float32Array(banyak * 3), 3),
    );
  }
  kerangka.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  kerangka.setAttribute(
    "color",
    new BufferAttribute(new Float32Array(warna), 3),
  );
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
  const normal = kelopak.getAttribute("normal");
  const lemah = Math.max(0, layu) ** 1.3;
  const tarikDepan = Math.sin(arahKepala);
  const tarikBawah = Math.cos(arahKepala);
  let n = 0;

  for (const helai of HELAI) {
    const sin = Math.sin(helai.putar);
    const cos = Math.cos(helai.putar);
    const ruas = helai.panjang / RUAS;
    const tulang = [{ maju: helai.dari, geser: 0, naik: helai.maju, angkat: 0 }];
    for (let i = 0; i <= RUAS; i++) {
      const u = i / RUAS;
      const angkat =
        helai.angkat * (1 - 1.3 * u) +
        kibas * u +
        lemah * helai.lemas * (1.25 * tarikDepan * u ** 0.8 + 0.5 * u * u);
      if (i === 0) {
        tulang[0].angkat = angkat;
        continue;
      }
      const belok = lemah * helai.lemas * 0.9 * tarikBawah * sin * u;
      const { maju, geser, naik } = tulang[i - 1];
      tulang.push({
        maju: maju + Math.cos(angkat) * Math.cos(belok) * ruas,
        geser: geser + Math.cos(angkat) * Math.sin(belok) * ruas,
        naik: naik + Math.sin(angkat) * ruas,
        angkat,
      });
    }

    const gulung = (1.1 * lemah - 0.22) / helai.lebar;
    for (const lingkar of helai.kawat) {
      for (const { u, x, sejajar, serong } of lingkar) {
        const i = Math.min(RUAS - 1, Math.floor(u * RUAS));
        const sisa = u * RUAS - i;
        const bawah = tulang[i];
        const atas = tulang[i + 1];
        const angkat = MathUtils.lerp(bawah.angkat, atas.angkat, sisa);
        const sinAngkat = Math.sin(angkat);
        const cosAngkat = Math.cos(angkat);
        const kerut =
          0.14 * lemah * Math.sin(u * 11 + helai.nomor * 3 + x * 2.5);
        const z = gulung * x * x + kerut * Math.min(1, u * 4);
        const px =
          x * (1 - 0.32 * lemah) +
          MathUtils.lerp(bawah.geser, atas.geser, sisa);
        const py = MathUtils.lerp(bawah.maju, atas.maju, sisa) - sinAngkat * z;
        const pz = MathUtils.lerp(bawah.naik, atas.naik, sisa) + cosAngkat * z;

        for (const { samping, muka } of CINCIN) {
          const nx = sejajar * samping;
          const ny = -serong * samping * cosAngkat - sinAngkat * muka;
          const nz = -serong * samping * sinAngkat + cosAngkat * muka;
          const qx = px + nx * JARI_KAWAT;
          const qy = py + ny * JARI_KAWAT;
          posisi.setXYZ(
            n,
            sin * qy + cos * qx,
            cos * qy - sin * qx,
            pz + nz * JARI_KAWAT,
          );
          normal.setXYZ(n, sin * ny + cos * nx, cos * ny - sin * nx, nz);
          n++;
        }
      }
    }
  }
  posisi.needsUpdate = true;
  normal.needsUpdate = true;
}
