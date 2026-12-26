import { useRef, useState, type FormEvent } from "react";
import {
  tombolHalaman,
  tombolHalamanUtama,
  tombolPanel,
} from "./tombol";

export function FormMasuk({ saatMasuk }: { saatMasuk: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pesan, setPesan] = useState("");
  const [mengirim, setMengirim] = useState(false);

  async function kirim(acara: FormEvent<HTMLFormElement>) {
    acara.preventDefault();
    const kataSandi = new FormData(acara.currentTarget).get("kata_sandi");
    setMengirim(true);
    setPesan("");
    try {
      const balasan = await fetch("/api/masuk", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kata_sandi: kataSandi }),
      });
      if (balasan.ok) return saatMasuk();
      setPesan(
        balasan.status === 401
          ? "Kata sandi salah."
          : "Server belum bisa memproses masuk. Coba lagi nanti.",
      );
    } catch {
      setPesan("Tidak ada koneksi. Mode demo tetap bisa dipakai.");
    } finally {
      setMengirim(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={tombolPanel}
        onClick={() => dialog.current?.showModal()}
      >
        Masuk
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="judul-masuk"
        className="m-auto w-[min(24rem,calc(100vw-2.5rem))] border border-batang bg-butter p-6 text-biji backdrop:bg-biji/60"
      >
        <form onSubmit={kirim}>
          <h2 id="judul-masuk" className="font-judul text-2xl font-semibold">
            Masuk sebagai peneliti
          </h2>
          <p className="mt-2">
            Data asli dikunci karena menunjukkan kapan kamar kosong.
          </p>
          <label htmlFor="kata-sandi" className="mt-5 block font-medium">
            Kata sandi
          </label>
          <input
            id="kata-sandi"
            name="kata_sandi"
            type="password"
            autoComplete="current-password"
            required
            aria-describedby="pesan-masuk"
            className="mt-1 h-11 w-full rounded-kontrol border border-batang bg-white px-3"
          />
          <p id="pesan-masuk" role="alert" className="mt-2 min-h-lh">
            {pesan}
          </p>
          <div className="mt-3 flex gap-3">
            <button
              type="submit"
              disabled={mengirim}
              className={tombolHalamanUtama}
            >
              {mengirim ? "Memeriksa" : "Masuk"}
            </button>
            <button
              type="button"
              className={tombolHalaman}
              onClick={() => dialog.current?.close()}
            >
              Batal
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
