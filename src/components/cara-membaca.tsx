export function CaraMembaca() {
  return (
    <section
      aria-labelledby="judul-cara"
      className="border-t border-batang/25 pt-8"
    >
      <h2 id="judul-cara" className="font-judul text-xl font-semibold">
        Cara membaca data ini
      </h2>
      <ul className="mt-3 max-w-[65ch] list-disc space-y-2 pl-5 marker:text-batang">
        <li>
          Hanya data malam yang dihitung, dari pukul 18.00 sampai jam tidur.
        </li>
        <li>
          Orang yang diam lama bisa terbaca kosong, karena sensor hanya
          menangkap gerakan.
        </li>
        <li>
          Pengujian baru dilakukan di tiga kamar, jadi hasilnya belum tentu
          berlaku untuk kamar lain.
        </li>
      </ul>
    </section>
  );
}
