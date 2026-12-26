import { db } from "@/lib/db";
import { periksaKiriman } from "@/lib/kiriman";
import { kunciCocok } from "@/lib/kunci";

export async function POST(request: Request) {
  if (!kunciCocok(request.headers.get("x-layu-key"), process.env.KUNCI_ALAT)) {
    return Response.json({ pesan: "x-layu-key salah" }, { status: 401 });
  }

  let isi: unknown;
  try {
    isi = await request.json();
  } catch {
    return Response.json({ pesan: "isi bukan JSON yang sah" }, { status: 400 });
  }

  const sekarang = Date.now();
  const hasil = periksaKiriman(isi, sekarang / 1000);
  if ("pesan" in hasil) return Response.json(hasil, { status: 400 });

  // Postgres menolak upsert yang memuat waktu yang sama dua kali.
  const baris = new Map(
    hasil.bacaan.map(({ waktu, lampu, cahaya, detik_kosong, sudut }) => [
      waktu,
      {
        waktu: new Date(waktu * 1000).toISOString(),
        lampu,
        cahaya,
        detik_kosong,
        sudut,
      },
    ]),
  );
  const klien = db();
  await klien
    .from("bacaan")
    .upsert([...baris.values()], { onConflict: "waktu" })
    .throwOnError();

  // Fase dicari untuk saat ini, bukan untuk waktu bacaan, karena alat memakainya
  // untuk bergerak sekarang walaupun yang dikirim data lama.
  const kini = new Date(sekarang).toISOString();
  const { data: periode } = await klien
    .from("periode")
    .select("kamar, fase")
    .lte("mulai", kini)
    .gt("selesai", kini)
    .order("mulai", { ascending: false })
    .limit(1)
    .maybeSingle<{ kamar: string; fase: "diam" | "aktif" }>()
    .throwOnError();

  return Response.json({
    diterima: hasil.bacaan.length,
    kamar: periode?.kamar ?? null,
    fase: periode?.fase ?? null,
  });
}
