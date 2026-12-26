export function KalimatStatus({ teks }: { teks: string }) {
  // Kunci tanpa angka: kalimat baru masuk per kata, sedangkan menit yang bertambah
  // hanya menggerakkan angkanya.
  const kunci = teks.replace(/\d+/g, "");
  return (
    <p className="flex min-h-[3lh] max-w-[8.2em] items-end font-judul text-[2.6rem] leading-[1.04] font-medium tracking-[-0.01em] sm:text-6xl lg:text-[clamp(2.9rem,4.4vw,4.4rem)]">
      <span className="sr-only">{teks}</span>
      <span key={kunci} aria-hidden className="text-balance">
        {teks.split(" ").map((kata, i) => (
          <span key={i}>
            <span className="-m-[0.16em] inline-block overflow-hidden p-[0.16em] align-bottom">
              <span
                className="inline-block origin-bottom-left animate-kata"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                {/^\d+$/.test(kata) ? (
                  <span key={kata} className="inline-block animate-angka">
                    {kata}
                  </span>
                ) : (
                  kata
                )}
              </span>
            </span>{" "}
          </span>
        ))}
      </span>
    </p>
  );
}
