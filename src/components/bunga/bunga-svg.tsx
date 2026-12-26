import { WARNA } from "./ukuran";

const HELAI = Array.from({ length: 8 }, (_, i) => i * 45);
const BENTUK = "M0 -12C-17 -24 -15 -44 0 -52C15 -44 17 -24 0 -12Z";

export function BungaSvg({ sudut, lampu }: { sudut: number; lampu: boolean }) {
  const layu = Math.round((sudut / 100) * 85);
  const warna = (asal: string) =>
    `color-mix(in oklab, ${WARNA.kering} ${layu}%, ${asal})`;
  return (
    <svg
      viewBox="-165 -210 330 300"
      className="mx-auto size-full max-w-xl"
      style={{ opacity: lampu ? 1 : 0.8 }}
      aria-hidden
    >
      <path d="M0 20V-40" stroke={WARNA.tangkai} strokeWidth="7" />
      <g transform="translate(0 -40)">
        <g
          className="transition-transform duration-700 ease-lembut"
          style={{ transform: `rotate(${-sudut}deg)` }}
        >
          <path d="M0 0V-100" stroke={WARNA.tangkai} strokeWidth="5" />
          <path
            d="M-42 -32C-36 -58 -14 -58 0 -44C14 -58 36 -58 42 -32"
            fill="none"
            stroke={WARNA.daunTerang}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <g transform="translate(0 -100)">
            {HELAI.map((putar) => (
              <path
                key={putar}
                d={BENTUK}
                fill={warna(WARNA.pangkal)}
                transform={`rotate(${putar + 22.5})`}
              />
            ))}
            {HELAI.map((putar) => (
              <path
                key={putar}
                d={BENTUK}
                fill={warna(WARNA.kelopak)}
                transform={`rotate(${putar}) scale(0.9)`}
              />
            ))}
            <circle r="17" fill={WARNA.biji} />
          </g>
        </g>
      </g>
      <circle cy="-40" r="7" fill={WARNA.pot} />
      <path d="M-34 18H34L26 74H-26Z" fill={WARNA.pot} />
    </svg>
  );
}
