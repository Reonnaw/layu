// Salin berkas ini menjadi rahasia.h, lalu isi. rahasia.h tidak ikut masuk Git.
#pragma once

// Sandi WiFi "LAYU" yang muncul saat WiFi alat diganti, minimal 8 huruf.
const char* SANDI_PORTAL = "SANDI_PORTAL";

// Topik di broker.emqx.io. Isi dengan teks acak dari `openssl rand -hex 8`. Siapa pun yang
// tahu kode ini bisa melihat kapan kamar kosong.
const char* KODE_ALAT = "ISI_KODE_ALAT";

// Alamat web LAYU, diakhiri /api/data.
const char* ALAMAT = "https://NAMA-PROYEK.vercel.app/api/data";

// Sama persis dengan KUNCI_ALAT di web.
const char* KUNCI_ALAT = "ISI_KUNCI_ALAT";
