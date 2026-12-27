/*
  LAYU: bunga matahari robotik yang menunduk saat lampu menyala di kamar kosong.

  Sambungan
    Sensor cahaya  3V3 - LDR - GPIO 34 - resistor 10k - GND
    Sensor gerak   HC-SR501: VCC -> 5V, GND -> GND, OUT -> GPIO 27
                   Jumper di H, trimpot waktu diputar ke paling singkat.
    Servo          VCC -> 5V, GND -> GND, sinyal -> GPIO 18
                   Pasang kapasitor 470 uF atau lebih di 5V dan GND dekat servo.

  Persiapan Arduino IDE
    Board   : "ESP32 Dev Module" (paket "esp32" by Espressif Systems, versi 4.0.0 ke atas)
    Library : tidak ada tambahan
    Serial Monitor: 115200 baud, Newline
    Isi rahasia.h dulu. Contohnya ada di rahasia.contoh.h.
*/

#include <HTTPClient.h>
#include <Preferences.h>
#include <WiFi.h>

#include "aturan.h"
#include "rahasia.h"

#if ESP_ARDUINO_VERSION_MAJOR < 4
#error "Perbarui paket esp32 di Boards Manager ke versi 4.0.0 ke atas."
#endif

// ===================== 1. SESUAIKAN DENGAN ALAT =====================

// true: 1 menit menjadi 3 detik dan tidak ada data yang dikirim. Dipakai untuk menyetel
// alat dan untuk presentasi. Harus false selama uji lapangan.
const bool MODE_UJI = true;

// Lihat angka "cahaya" di Serial Monitor saat lampu menyala dan mati pada malam hari,
// lalu isi dua angka di antaranya. Jaraknya mencegah lampu terbaca berkedip.
const int BATAS_NYALA = 2000;
const int BATAS_MATI = 1500;
// true jika angkanya mengecil saat terang, seperti pada kebanyakan modul LDR siap pakai.
const bool CAHAYA_TERBALIK = false;

// Lebar pulsa servo dalam mikrodetik. Dalam mode uji, ketik angka 500 sampai 2500 di
// Serial Monitor untuk mencari posisi tegak dan layu 100 derajat. Ketik 0 jika selesai.
const int PULSA_TEGAK = 1000;
const int PULSA_LAYU = 2050;

// ===================== 2. PENGATURAN LANJUTAN =====================

const uint8_t PIN_CAHAYA = 34;  // harus GPIO 32 sampai 39, pin lain terganggu WiFi
const uint8_t PIN_GERAK = 27;
const uint8_t PIN_SERVO = 18;

const float PERCEPATAN = MODE_UJI ? 20 : 1;
const float LAJU_SERVO = 20;             // derajat per detik, supaya bunga tidak tersentak
const uint32_t LAMPU_STABIL_MS = 2000;   // bayangan orang lewat tidak dianggap lampu mati
const uint32_t ABAIKAN_GERAK_MS = 5000;  // gerakan bunga sendiri tidak dianggap orang
const uint32_t SELANG_CATAT_MS = 30000;
const uint32_t SELANG_ULANG_MS = 10000;
const time_t WAKTU_TERAWAL = 1767200400;  // 1 Januari 2026 WIB, sama dengan batas di web

const int MAKS_KIRIMAN = 100;  // web menerima paling banyak 200
// shortcut: antrean ada di RAM, cukup untuk sekitar 24 jam tanpa WiFi dan hilang jika
// listrik putus. Pindahkan ke flash jika WiFi dan listrik sering mati bersamaan.
const int MAKS_ANTREAN = 3000;

// ===================== 3. PROGRAM =====================

struct Bacaan {
  uint32_t waktu;
  uint32_t detikKosong;
  uint16_t cahaya;
  uint8_t sudut;
  bool lampu;
};

QueueHandle_t antrean;
Preferences simpanan;
volatile bool faseDiam = false;

Gerak gerak = {0, 0, 0};
float sudutServo = 0;
int pulsaManual = 0;
bool lampu = false;
Bacaan dicatat = {};

int bacaCahaya() {
  // Lampu LED berkedip 100 kali per detik, jadi rata-ratanya diambil dari dua kedipan.
  int jumlah = 0;
  for (int i = 0; i < 20; i++) {
    jumlah += analogRead(PIN_CAHAYA);
    delay(1);
  }
  const int cahaya = jumlah / 20;
  return CAHAYA_TERBALIK ? 4095 - cahaya : cahaya;
}

void tulisServo() {
  const float pulsa =
    pulsaManual ? pulsaManual : PULSA_TEGAK + (PULSA_LAYU - PULSA_TEGAK) * sudutServo / 100;
  ledcWrite(PIN_SERVO, pulsa * 65536 / 20000);  // 16 bit pada 50 Hz
}

void catat(const Bacaan& b) {
  if (xQueueSend(antrean, &b, 0) != pdTRUE) {
    Bacaan terlama;
    xQueueReceive(antrean, &terlama, 0);
    xQueueSend(antrean, &b, 0);
    Serial.println("Antrean penuh, bacaan terlama dibuang.");
  }
  dicatat = b;
}

bool kirim(const Bacaan* daftar, int jumlah) {
  if (WiFi.status() != WL_CONNECTED) return false;

  String isi = "{\"bacaan\":[";
  for (int i = 0; i < jumlah; i++) {
    const Bacaan& b = daftar[i];
    char satu[128];
    snprintf(
      satu, sizeof satu, "%s{\"waktu\":%lu,\"lampu\":%s,\"cahaya\":%u,\"detik_kosong\":%lu,\"sudut\":%u}",
      i ? "," : "", (unsigned long)b.waktu, b.lampu ? "true" : "false", b.cahaya,
      (unsigned long)b.detikKosong, b.sudut
    );
    isi += satu;
  }
  isi += "]}";

  HTTPClient http;
  http.useBuiltinCACertBundle();
  if (!http.begin(ALAMAT)) return false;
  http.setTimeout(15000);
  http.addHeader("content-type", "application/json");
  http.addHeader("x-layu-key", KUNCI_ALAT);
  const int kode = http.POST(isi);
  const String balasan = kode > 0 ? http.getString() : HTTPClient::errorToString(kode);
  http.end();
  Serial.printf("Kirim %d bacaan: %d %s\n", jumlah, kode, balasan.substring(0, 200).c_str());

  // Isi yang ditolak akan selalu ditolak. Jika terus diulang, data sesudahnya tertahan.
  if (kode == 400) return true;
  if (kode != 200) return false;

  // Tanpa periode, fase berisi null dan bunga bergerak seperti biasa.
  const bool diam = balasan.indexOf("\"fase\":\"diam\"") >= 0;
  if (diam != faseDiam) {
    faseDiam = diam;
    simpanan.putBool("diam", diam);
  }
  return true;
}

// Berjalan terpisah supaya WiFi yang lambat tidak menghentikan sensor dan servo.
void tugasKirim(void*) {
  static Bacaan daftar[MAKS_KIRIMAN];
  int jumlah = 0;
  for (;;) {
    while (jumlah < MAKS_KIRIMAN
           && xQueueReceive(antrean, &daftar[jumlah], jumlah ? 0 : portMAX_DELAY) == pdTRUE) {
      jumlah++;
    }
    if (kirim(daftar, jumlah)) jumlah = 0;
    else vTaskDelay(pdMS_TO_TICKS(SELANG_ULANG_MS));
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_GERAK, INPUT_PULLDOWN);
  ledcAttach(PIN_SERVO, 50, 16);
  tulisServo();
  lampu = bacaCahaya() > BATAS_NYALA;

  if (MODE_UJI) {
    Serial.println("MODE UJI: 1 menit menjadi 3 detik, data tidak dikirim.");
    return;
  }

  // Fase terakhir disimpan supaya bunga tetap diam jika alat menyala ulang tanpa WiFi.
  simpanan.begin("layu");
  faseDiam = simpanan.getBool("diam", false);

  antrean = xQueueCreate(MAKS_ANTREAN, sizeof(Bacaan));
  if (!antrean || xTaskCreate(tugasKirim, "kirim", 12288, nullptr, 1, nullptr) != pdPASS) {
    Serial.println("Memori tidak cukup, menyala ulang.");
    delay(5000);
    ESP.restart();
  }
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_NAMA, WIFI_SANDI);
  configTime(0, 0, "id.pool.ntp.org", "time.google.com");
}

void loop() {
  static uint32_t sebelumnya = millis(), gerakanTerakhir = millis(), turunTerakhir = 0;
  static uint32_t lampuSama = 0, catatTerakhir = 0, tampilTerakhir = 0;

  const int cahaya = bacaCahaya();
  const uint32_t kini = millis();
  const float selang = (kini - sebelumnya) / 1000.0f;
  sebelumnya = kini;

  const bool terang = cahaya > (lampu ? BATAS_MATI : BATAS_NYALA);
  if (terang == lampu) {
    lampuSama = kini;
  } else if (kini - lampuSama >= LAMPU_STABIL_MS) {
    lampu = terang;
  }

  const bool adaGerakan = digitalRead(PIN_GERAK) && kini - turunTerakhir >= ABAIKAN_GERAK_MS;
  if (adaGerakan) gerakanTerakhir = kini;
  const float detikKosong = (kini - gerakanTerakhir) / 1000.0f * PERCEPATAN;

  gerak = gerakBerikutnya(gerak, lampu, detikKosong, selang * PERCEPATAN);
  const float tujuan = faseDiam ? 0 : gerak.sudut;
  if (tujuan > sudutServo) turunTerakhir = kini;
  sudutServo += constrain(tujuan - sudutServo, -LAJU_SERVO * selang, LAJU_SERVO * selang);
  tulisServo();

  if (MODE_UJI && Serial.available()) {
    const int pulsa = Serial.readStringUntil('\n').toInt();
    pulsaManual = pulsa >= 500 && pulsa <= 2500 ? pulsa : 0;
  }

  const Bacaan b = {
    (uint32_t)time(nullptr), (uint32_t)detikKosong, (uint16_t)cahaya, (uint8_t)lroundf(sudutServo), lampu
  };
  // Selain berkala, perubahan langsung dicatat supaya menitnya tepat.
  const bool berubah = b.lampu != dicatat.lampu || abs(b.sudut - dicatat.sudut) >= 10
                       || (adaGerakan && dicatat.detikKosong >= 60);
  if (!MODE_UJI && b.waktu >= WAKTU_TERAWAL && b.waktu > dicatat.waktu
      && (berubah || kini - catatTerakhir >= SELANG_CATAT_MS)) {
    catat(b);
    catatTerakhir = kini;
  }

  if (kini - tampilTerakhir >= 1000) {
    tampilTerakhir = kini;
    Serial.printf(
      "cahaya %d | lampu %s | gerakan %s | kosong %lu dtk | sudut %d%s", cahaya, lampu ? "nyala" : "mati",
      adaGerakan ? "ada" : "-", (unsigned long)b.detikKosong, b.sudut, faseDiam ? " (fase diam)" : ""
    );
    if (pulsaManual) Serial.printf(" | servo disetel %d", pulsaManual);
    if (!MODE_UJI) {
      Serial.printf(
        " | WiFi %s | jam %s | antrean %u", WiFi.status() == WL_CONNECTED ? "tersambung" : "putus",
        b.waktu >= WAKTU_TERAWAL ? "siap" : "belum", (unsigned)uxQueueMessagesWaiting(antrean)
      );
    }
    Serial.println();
  }
}
