import {
  type BufferGeometry,
  Color,
  InstancedBufferGeometry,
  MeshStandardMaterial,
} from "three";

const LAPIS = 18;

// Dipakai bersama supaya semua bagian mengering pada saat yang sama.
export const kering = { value: 0 };

// Bulu dibuat dari kulit yang digambar berulang makin ke luar, dan tiap lapis hanya
// menyisakan penampang helainya. Atributnya milik bentuk asal, jadi bulu ikut melentur.
export function lapisiBulu(kulit: BufferGeometry) {
  const bulu = new InstancedBufferGeometry();
  bulu.index = kulit.index;
  bulu.attributes = kulit.attributes;
  bulu.instanceCount = LAPIS;
  return bulu;
}

const VERTEX_DEKLARASI = `#include <common>
uniform float uPanjang;
attribute float lintang;
varying vec2 vBulu;
varying float vTinggi;
varying float vLintang;`;

const VERTEX_LETAK = `#include <begin_vertex>
vTinggi = float(gl_InstanceID) / float(${LAPIS - 1});
vBulu = uv;
vLintang = lintang;
transformed += normal * uPanjang * vTinggi;`;

const FRAGMENT_DEKLARASI = `#include <common>
uniform float uKerapatan;
uniform float uKering;
uniform vec3 uWarnaKering;
varying vec2 vBulu;
varying float vTinggi;
varying float vLintang;
float acakBulu(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}`;

const FRAGMENT_WARNA = `#include <color_fragment>
diffuseColor.rgb = mix(diffuseColor.rgb, uWarnaKering, uKering);
vec2 letakBulu = vBulu * uKerapatan + vec2(0.6, 1.1) * vTinggi;
// Digeser bergelombang supaya barisan helainya tidak terbaca sebagai kotak-kotak.
letakBulu += 0.4 * sin(letakBulu.yx * 1.9) + 0.25 * sin(letakBulu.yx * 4.3 + 1.0);
vec2 selBulu = floor(letakBulu);
float acakHelai = acakBulu(selBulu);
float ujungHelai = 0.5 + 0.5 * acakHelai;
#ifdef BERALUR
  // Bekas lipatan kawat: satu di tengah helai dan satu mengikuti tiap tepinya.
  float alur = max(
    exp(-pow(vLintang / 0.09, 2.0)),
    0.75 * exp(-pow((abs(vLintang) - 0.58) / 0.08, 2.0))
  );
  ujungHelai *= 1.0 - 0.6 * alur;
  diffuseColor.rgb *= 1.0 - 0.2 * alur;
#endif
vec2 geserBulu = vec2(acakBulu(selBulu + 7.0), acakBulu(selBulu + 13.0)) - 0.5;
float jarakHelai = length(fract(letakBulu) - 0.5 - geserBulu * 0.35);
float tebalHelai = 0.8 * (1.0 - vTinggi / ujungHelai);
if (vTinggi > 0.0) diffuseColor.a = step(jarakHelai, tebalHelai);
diffuseColor.rgb *= mix(0.86, 1.2, vTinggi) * mix(0.95, 1.05, acakHelai);`;

const FRAGMENT_NORMAL = `#include <normal_fragment_maps>
normal = normalize(normal + 0.22 * (vec3(acakHelai, geserBulu + 0.5) - 0.5));`;

type Pilihan = {
  warna?: string;
  warnaKering: string;
  panjang: number;
  kerapatan: number;
  beralur?: boolean;
};

export function buatBahanBulu({
  warna,
  warnaKering,
  panjang,
  kerapatan,
  beralur = false,
}: Pilihan) {
  const bahan = new MeshStandardMaterial({
    color: warna ?? "white",
    vertexColors: !warna,
    roughness: 1,
    alphaTest: 0.5,
  });
  if (beralur) bahan.defines = { ...bahan.defines, BERALUR: "" };
  bahan.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uPanjang: { value: panjang },
      uKerapatan: { value: kerapatan },
      uKering: kering,
      uWarnaKering: { value: new Color(warnaKering) },
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", VERTEX_DEKLARASI)
      .replace("#include <begin_vertex>", VERTEX_LETAK);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", FRAGMENT_DEKLARASI)
      .replace("#include <color_fragment>", FRAGMENT_WARNA)
      .replace("#include <normal_fragment_maps>", FRAGMENT_NORMAL);
  };
  return bahan;
}
