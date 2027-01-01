import { describe, expect, it } from "vitest";
import { lengkungTangkai } from "./lengkung";
import { UKURAN } from "./ukuran";

const { lengan, tangkai } = UKURAN;
const ujung = (sudut: number) => lengkungTangkai(sudut).at(-1)!;

describe("lengkungTangkai", () => {
  it("lurus ke atas saat bunga tegak", () => {
    expect(ujung(0)).toEqual({
      y: expect.closeTo(lengan.panjang - lengan.jepit + tangkai.panjang),
      z: 0,
      arah: 0,
    });
  });

  it("makin turun dan makin menunduk seiring sudutnya", () => {
    const sudut = [0, 30, 60, 100].map(ujung);
    for (let i = 1; i < sudut.length; i++) {
      expect(sudut[i].y).toBeLessThan(sudut[i - 1].y);
      expect(sudut[i].arah).toBeGreaterThan(sudut[i - 1].arah);
    }
  });

  it("searah dengan lengan selama masih dijepit", () => {
    const titik = lengkungTangkai(100);
    const ruasJepit = Math.floor(
      (lengan.jepit / tangkai.panjang) * (titik.length - 1),
    );
    for (const { arah } of titik.slice(0, ruasJepit + 1)) {
      expect(arah).toBeCloseTo(titik[0].arah);
    }
  });

  it("melentur bertahap, tanpa patahan di satu titik", () => {
    const arah = lengkungTangkai(100).map((titik) => titik.arah);
    const belokan = arah.slice(1).map((satu, i) => satu - arah[i]);
    expect(Math.max(...belokan)).toBeLessThan(0.2);
  });
});
