# LAYU

LAYU adalah bunga matahari robotik di atas meja yang menunduk saat lampu menyala di kamar
kosong. Alatnya memakai ESP32, sensor cahaya, sensor gerak PIR, radar, dan satu servo.
Web ini menampilkan bunga 3D yang mengikuti alat, serta menerima dan menyimpan data pengujian.

Tanpa masuk, halaman berjalan dalam mode demo: satu detik mewakili satu menit, semua
dihitung di browser, dan grafiknya memakai data contoh. Aturan geraknya ada di
`src/lib/aturan.ts` dan angkanya harus sama dengan `alat/layu/aturan.h`. Ukuran pot, lengan, dan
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

## Tampilan langsung

Alat mengirim keadaannya setiap detik ke broker publik `broker.emqx.io`, dan browser membacanya
langsung dari sana. Supabase dan variabel lingkungan tidak diperlukan. Buka web dengan kode dari
`rahasia.h`:

```
http://localhost:3000/#alat=KODE_ALAT
```

Halaman ini juga menampilkan bacaan sensor cahaya, PIR, dan radar satu per satu.

Broker hanya menyimpan keadaan terakhir. Riwayat tetap dikirim ke `/api/data`. Broker ini
terbuka untuk umum, jadi bagikan kodenya hanya kepada orang yang boleh tahu kapan kamar kosong,
dan jangan memakai tampilan ini sebagai data penelitian.

## Variabel lingkungan

| Nama                  | Isi                                               |
| --------------------- | ------------------------------------------------- |
| `SUPABASE_URL`        | Alamat proyek Supabase                            |
| `SUPABASE_SECRET_KEY` | Secret key Supabase, hanya dipakai di server      |
| `KUNCI_ALAT`          | Kunci yang dikirim ESP32 di header `x-layu-key`   |
| `KATA_SANDI`          | Kata sandi peneliti                               |
| `RAHASIA_SESI`        | Teks acak panjang untuk menandatangani cookie sesi |

## Memasang kode ESP32

Kodenya ada di `alat/layu`. Sambungan kabel dan pengaturan papan tertulis di bagian atas
`layu.ino`.

1. Salin `alat/layu/rahasia.contoh.h` menjadi `alat/layu/rahasia.h`, lalu isi sandi
   portal, kode alat, alamat web, dan kunci. `KUNCI_ALAT` harus sama dengan di web.
   Pasang library `WiFiManager` (tzapu) dan `PubSubClient` (Nick O'Leary) di Library Manager.
2. Unggah `layu.ino` dengan `MODE_UJI` bernilai `true`. Satu menit menjadi 3 detik. Data
   tidak direkam, tetapi tetap muncul di tampilan langsung.
3. Atur radar lewat aplikasi HLKRadarTool: jarak paling jauh sebesar kamar, dan jeda tanpa
   orang 1 detik. Jarak yang terlalu jauh membuat kamar sebelah ikut terbaca.
4. Lihat Serial Monitor (115200), lalu sesuaikan `BATAS_NYALA`, `BATAS_MATI`, `PULSA_TEGAK`,
   dan `PULSA_LAYU`.
5. Isi tabel `periode`, ubah `MODE_UJI` menjadi `false`, lalu unggah lagi. Kiriman yang
   berhasil tampil sebagai `Kirim 1 bacaan: 200`.

Alat mencatat setiap 30 detik dan setiap ada perubahan. Tanpa WiFi, bacaan ditahan sekitar 24
jam selama alat tetap menyala. Pada fase `diam` bunga tidak bergerak. Tanpa periode, bunga
bergerak seperti pada fase `aktif`.

### Mengganti WiFi

WiFi tidak ditulis di kode. Halaman pengaturannya terbuka sendiri jika WiFi yang tersimpan tidak
ditemukan, atau jika tombol BOOT di ESP32 ditahan 3 detik.

1. Sambungkan HP ke WiFi `LAYU` dengan `SANDI_PORTAL`.
2. Buka http://192.168.4.1, pilih Configure WiFi, lalu isi WiFi baru.

WiFi harus 2,4 GHz dan tidak memakai halaman login. Halaman tertutup setelah 3 menit tidak
dipakai, lalu alat mencoba lagi WiFi yang tersimpan. Sensor dan bunga tetap bekerja selama itu.

### Uji sensor

Dalam `MODE_UJI`, ketik `s` di Serial Monitor. Ada 1 menit untuk bersiap, lalu PIR dan radar
dicatat bersamaan selama 15 menit dengan waktu sebenarnya:

```
SESI SELESAI
  PIR: terdeteksi 12 dtk, terlama kosong 655 dtk
  PIR dan radar: terdeteksi 900 dtk, terlama kosong 3 dtk
```

- Sesi dengan orang di kamar keliru jika terlama kosong 600 detik atau lebih.
- Sesi kamar kosong keliru jika terdeteksi lebih dari 0 detik.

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
- `detik_kosong` adalah lama sejak orang terakhir terdeteksi oleh PIR atau radar.
- `sudut` dari 0 (tegak) sampai 100 (layu).
- `pir` dan `radar` boleh ikut dikirim sebagai `true` atau `false`, tetapi tidak disimpan.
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
  ('A', 'diam',  '2027-01-09 12:00+07', '2027-01-11 12:00+07'),
  ('A', 'aktif', '2027-01-11 12:00+07', '2027-01-13 12:00+07'),
  ('A', 'diam',  '2027-01-13 12:00+07', '2027-01-15 12:00+07'),
  ('A', 'aktif', '2027-01-15 12:00+07', '2027-01-17 12:00+07');

insert into jam_tidur (malam, kamar, pukul) values
  ('2027-01-09', 'A', '2027-01-10 00:15+07');
```

`malam` memakai tanggal saat pukul 18.00, walaupun jam tidurnya lewat tengah malam.

## Menghitung menit terbuang

`src/lib/hitung.ts` menghitung satu malam, dari pukul 18.00 sampai jam tidur, atau sampai pukul
23.00 jika jam tidurnya belum diisi.

- Kepergian adalah 10 menit atau lebih tanpa orang terdeteksi, dihitung sejak deteksi terakhir.
- Menit terbuang adalah lama lampu menyala selama kepergian.
- Satu bacaan berlaku sampai bacaan berikutnya, paling lama 2 menit. Selebihnya tidak ada data.
- Kepergian yang masih berjalan pada jam tidur dibuang, karena penghuninya tidur di kamar.
