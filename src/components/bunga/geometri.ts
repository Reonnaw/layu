import {
  BufferAttribute,
  LatheGeometry,
  SphereGeometry,
  SplineCurve,
  Vector2,
} from "three";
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

export const kubah = bola(UKURAN.kepala.jariBiji, 0.6).translate(0, 0, 0.95);
export const dasarKepala = bola(1.25, 0.4).translate(0, 0, -0.3);

const titikProfil = (profil: [number, number][]) =>
  profil.map(([x, y]) => new Vector2(x, y));

const { tinggi, jariAtas, jariBawah } = UKURAN.pot;
export const pot = new LatheGeometry(
  titikProfil([
    [0, 0],
    [jariBawah - 0.35, 0],
    [jariBawah - 0.1, 0.08],
    [jariBawah, 0.3],
    [jariAtas - 0.42, tinggi - 1.35],
    [jariAtas - 0.1, tinggi - 1.25],
    [jariAtas + 0.05, tinggi - 1.05],
    [jariAtas + 0.05, tinggi - 0.22],
    [jariAtas - 0.05, tinggi - 0.05],
    [jariAtas - 0.2, tinggi],
    [jariAtas - 0.35, tinggi - 0.05],
    [jariAtas - 0.5, tinggi - 0.6],
  ]),
  72,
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
