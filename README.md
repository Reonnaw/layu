# LAYU

LAYU adalah bunga matahari robotik di atas meja yang menunduk saat lampu menyala di kamar
kosong. Alatnya memakai ESP32, sensor cahaya, sensor gerak PIR, dan satu servo. Web ini
menampilkan bunga 3D yang mengikuti alat, serta menerima dan menyimpan data pengujian.

Tanpa masuk, halaman berjalan dalam mode demo: satu detik mewakili satu menit, semua
dihitung di browser, dan grafiknya memakai data contoh. Aturan geraknya ada di
`src/lib/aturan.ts` dan angkanya harus sama dengan kode ESP32. Ukuran pot, tiang, dan
tangkai ada di `src/components/bunga/ukuran.ts`.

## Menjalankan

1. Buat proyek di Supabase, lalu jalankan `supabase/skema.sql` di SQL Editor.
2. Salin `.env.example` menjadi `.env.local` dan isi nilainya.
3. Jalankan:

```sh
pnpm install
pnpm dev
```

Halaman terbuka di http://localhost:3000. Pemeriksaan kode: `pnpm test`, `pnpm lint`, dan
`pnpm build`.

## Variabel lingkungan

| Nama                  | Isi                                               |
| --------------------- | ------------------------------------------------- |
| `SUPABASE_URL`        | Alamat proyek Supabase                            |
| `SUPABASE_SECRET_KEY` | Secret key Supabase, hanya dipakai di server      |
| `KUNCI_ALAT`          | Kunci yang dikirim ESP32 di header `x-layu-key`   |
| `KATA_SANDI`          | Kata sandi peneliti                               |
| `RAHASIA_SESI`        | Teks acak panjang untuk menandatangani cookie sesi |

## Kiriman ESP32

`POST /api/data` dengan header `x-layu-key` dan `content-type: application/json`:

```json
{
  "bacaan": [
    { "waktu": 1799420400, "lampu": true, "cahaya": 2150, "detik_kosong": 1260, "sudut": 60 }
  ]
}
```

- `waktu` dalam detik Unix, paling lama 5 menit di depan jam server.
- `detik_kosong` adalah lama sejak gerakan terakhir.
- `sudut` dari 0 (tegak) sampai 100 (layu).
- Satu kiriman memuat 1 sampai 200 bacaan. Bacaan dengan `waktu` yang sama ditimpa, jadi
  data yang tertahan aman dikirim ulang.

Balasannya `{ "diterima": 1, "kamar": "A", "fase": "aktif" }`. `kamar` dan `fase` adalah
periode yang berlaku saat kiriman diterima, atau `null` jika tidak ada. Kunci yang salah
dibalas 401, dan isi yang salah dibalas 400 dengan `pesan` yang menyebut kolomnya.

## Mengisi periode

Alat digilir ke beberapa kamar. Kamar dan fase setiap bacaan ditentukan dari tabel
`periode`, yang diisi lewat SQL Editor Supabase:

```sql
insert into periode (kamar, fase, mulai, selesai) values
  ('A', 'diam',  '2027-01-04 12:00+07', '2027-01-07 12:00+07'),
  ('A', 'aktif', '2027-01-07 12:00+07', '2027-01-10 12:00+07');

insert into jam_tidur (malam, kamar, pukul) values
  ('2027-01-04', 'A', '2027-01-05 00:15+07');
```

`malam` memakai tanggal saat pukul 18.00, walaupun jam tidurnya lewat tengah malam.
