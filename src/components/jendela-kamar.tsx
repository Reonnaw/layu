// Jendela tetangga: kiri, atas, dan apakah baru menyala saat malam.
const TETANGGA: [x: number, y: number, malam: boolean][] = [
  [30, 292, false],
  [58, 292, true],
  [30, 326, true],
  [58, 326, true],
  [112, 322, true],
  [140, 322, false],
  [196, 262, true],
  [226, 262, false],
  [256, 262, true],
  [196, 298, false],
  [226, 298, true],
  [256, 298, true],
  [226, 334, false],
];

// Di luar jendela hari bergerak dari senja ke malam selama layar pertama digulir.
export function JendelaKamar() {
  return (
    <svg
      viewBox="0 0 330 400"
      aria-hidden
      className="absolute top-[calc(var(--atas)+0.13*var(--tinggi))] left-[calc(var(--pusat)+0.045*var(--tinggi))] -z-10 h-[calc(0.46*var(--tinggi))] gulir-tertinggal"
    >
      <defs>
        <linearGradient id="senja" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4630" />
          <stop offset="0.5" stopColor="#c9743a" />
          <stop offset="0.85" stopColor="#f5b65c" />
        </linearGradient>
        <linearGradient id="malam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24160f" />
          <stop offset="1" stopColor="#5a3a2b" />
        </linearGradient>
        <clipPath id="kaca">
          <path d="M14 380V165A151 151 0 0 1 316 165V380Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#kaca)">
        <rect width="330" height="400" fill="url(#senja)" />
        <rect
          width="330"
          height="400"
          fill="url(#malam)"
          className="gulir-malam group-data-[lampu=false]/kamar:animate-none"
        />
        <g className="gulir-bulan [--dari:14rem]">
          <circle cx="222" cy="112" r="34" className="fill-butter" />
          <circle cx="212" cy="102" r="6" className="fill-dinding-layu" />
          <circle cx="232" cy="122" r="9" className="fill-dinding-layu" />
        </g>
        <path
          d="M14 400V276H86V306H100V400ZM100 400V306H166V400ZM182 400V244H284V400ZM284 400V318H330V400Z"
          className="fill-malam"
        />
        {TETANGGA.map(([x, y, malam]) => (
          <rect
            key={`${x} ${y}`}
            x={x}
            y={y}
            width="14"
            height="20"
            rx="2"
            className={`fill-kelopak ${malam ? "gulir-malam group-data-[lampu=false]/kamar:animate-none" : ""}`}
          />
        ))}
      </g>
      <g className="transition-colors duration-500 group-data-[lampu=false]/kamar:text-cokelat text-krem">
        <path
          d="M165 14V380M14 222H316"
          stroke="currentColor"
          strokeWidth="9"
        />
        <path
          d="M14 380V165A151 151 0 0 1 316 165V380Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="18"
        />
        <rect y="376" width="330" height="20" rx="5" fill="currentColor" />
      </g>
    </svg>
  );
}
