"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  type XAxisTickContentProps,
  YAxis,
} from "recharts";
import type { RingkasanMalam } from "@/lib/jenis";
import { tulisMalam } from "@/lib/waktu";

const LEBAR_PER_MALAM = 40;
const BATANG = {
  stackId: "malam",
  maxBarSize: 52,
  animationDuration: 900,
  strokeWidth: 2,
  radius: [12, 12, 0, 0] as [number, number, number, number],
};

function tandaMalam(malam: RingkasanMalam[]) {
  return function Tanda({ x, y, index }: XAxisTickContentProps) {
    const { menitTerbuang, malam: tanggal } = malam[index];
    const [kiri, atas] = [Number(x), Number(y)];
    // Nama bulan cukup ditulis di awal dan saat bulannya berganti.
    const tandaBulan = index === 0 || tanggal.endsWith("-01");
    return (
      <g fill="var(--color-biji)" fontSize={14} textAnchor="middle">
        <text x={kiri} y={atas + 14}>
          {tandaBulan ? tulisMalam(tanggal) : Number(tanggal.slice(-2))}
        </text>
        {menitTerbuang === 0 && (
          <text x={kiri} y={atas - 14}>
            0
          </text>
        )}
        {menitTerbuang === null && (
          <text
            textAnchor="start"
            transform={`translate(${kiri + 5} ${atas - 16}) rotate(-90)`}
          >
            tidak ada data
          </text>
        )}
      </g>
    );
  };
}

function Keterangan({ active, payload }: TooltipContentProps) {
  const malam: RingkasanMalam | undefined = payload[0]?.payload;
  if (!active || !malam) return null;
  return (
    <div className="rounded-kontrol bg-biji px-4 py-3 text-sm text-butter">
      <p className="font-semibold">
        {malam.menitTerbuang === null
          ? "Tidak ada data"
          : `${malam.menitTerbuang} menit`}
      </p>
      <p>
        {tulisMalam(malam.malam)}
        {malam.fase && `, fase ${malam.fase}`}
      </p>
      {malam.menitTerbuang !== null && (
        <p>
          {malam.keluarLampuMenyala} dari {malam.kaliKeluar} kali keluar, lampu
          menyala
        </p>
      )}
    </div>
  );
}

const menitFase = (fase: RingkasanMalam["fase"]) => (malam: RingkasanMalam) =>
  malam.fase === fase ? malam.menitTerbuang : null;

export default function GrafikMalam({ malam }: { malam: RingkasanMalam[] }) {
  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: malam.length * LEBAR_PER_MALAM }}>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart
            data={malam}
            margin={{ top: 24, right: 4, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--color-biji)"
              strokeOpacity={0.12}
            />
            <XAxis
              dataKey="malam"
              tick={tandaMalam(malam)}
              tickLine={false}
              interval={0}
              stroke="var(--color-biji)"
            />
            <YAxis
              width={32}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              stroke="var(--color-biji)"
              fontSize={14}
            />
            <Tooltip
              content={Keterangan}
              cursor={{ fill: "var(--color-kelopak)", fillOpacity: 0.18 }}
              isAnimationActive={false}
            />
            <Bar
              {...BATANG}
              dataKey={menitFase("diam")}
              fill="var(--color-cokelat)"
              stroke="var(--color-biji)"
            >
              <LabelList
                position="top"
                fill="var(--color-biji)"
                fontSize={14}
                fontWeight={600}
              />
            </Bar>
            <Bar
              {...BATANG}
              dataKey={menitFase("aktif")}
              fill="var(--color-kelopak)"
              stroke="var(--color-biji)"
            >
              <LabelList
                position="top"
                fill="var(--color-biji)"
                fontSize={14}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
