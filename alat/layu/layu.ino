/*
  LAYU: bunga matahari robotik yang menunduk saat lampu menyala di kamar kosong.

  Sambungan
    Sensor cahaya  3V3 - LDR - GPIO 34 - resistor 10k - GND
    Sensor gerak   HC-SR501: VCC -> 5V, GND -> GND, OUT -> GPIO 27
                   Jumper di H, trimpot waktu diputar ke paling singkat.
    Radar          HLK-LD2410C: VCC -> 5V, GND -> GND, OUT -> GPIO 26. TX dan RX kosong.
                   Atur lewat aplikasi HLKRadarTool: jarak paling jauh sebesar kamar (satu
                   gate 0,75 m) supaya kamar sebelah tidak terbaca, dan jeda tanpa orang
                   (no-one duration) 1 detik.
    Servo          VCC -> 5V, GND -> GND, sinyal -> GPIO 18
                   Pasang kapasitor 470 uF atau lebih di 5V dan GND dekat servo.

  Persiapan Arduino IDE
    Board   : "ESP32 Dev Module" (paket "esp32" by Espressif Systems, versi 4.0.0 ke atas)
    Library : "WiFiManager" by tzapu dan "PubSubClient" by Nick O'Leary
    Serial Monitor: 115200 baud, Newline
    Isi rahasia.h dulu. Contohnya ada di rahasia.contoh.h.

  Mengganti WiFi
    Tahan tombol BOOT di ESP32 selama 3 detik, atau nyalakan alat di tempat tanpa WiFi yang
    dikenal. Sambungkan HP ke WiFi "LAYU" dengan SANDI_PORTAL, buka http://192.168.4.1, lalu
    pilih WiFi baru. Halaman ini tertutup sendiri setelah 3 menit tidak dipakai.
*/

#include <HTTPClient.h>
#include <NetworkClientSecure.h>
#include <Preferences.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiManager.h>

#include "aturan.h"
#include "rahasia.h"

#if ESP_ARDUINO_VERSION_MAJOR < 4
#error "Perbarui paket esp32 di Boards Manager ke versi 4.0.0 ke atas."
#endif

// ===================== 1. SESUAIKAN DENGAN ALAT =====================

// true: 1 menit menjadi 3 detik dan data tidak direkam, tetapi tetap tampil langsung di web.
// Dipakai untuk menyetel alat dan untuk presentasi. Harus false selama uji lapangan.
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

// Dalam mode uji, ketik s untuk membandingkan PIR dengan PIR dan radar. Ada 1 menit untuk
// bersiap, lalu 15 menit dihitung dengan waktu sebenarnya. Bunga diam selama sesi.
const uint32_t SESI_SIAP_MS = 60000;
const uint32_t SESI_LAMA_MS = 15 * 60000;

// ===================== 2. PENGATURAN LANJUTAN =====================

const uint8_t PIN_CAHAYA = 34;  // harus GPIO 32 sampai 39, pin lain terganggu WiFi
const uint8_t PIN_GERAK = 27;
const uint8_t PIN_RADAR = 26;
const uint8_t PIN_SERVO = 18;
const uint8_t PIN_TOMBOL = 0;  // tombol BOOT di papan ESP32

const float PERCEPATAN = MODE_UJI ? 20 : 1;
const float LAJU_SERVO = 20;             // derajat per detik, supaya bunga tidak tersentak
const uint32_t LAMPU_STABIL_MS = 2000;   // bayangan orang lewat tidak dianggap lampu mati
const uint32_t ABAIKAN_GERAK_MS = 5000;  // gerakan bunga sendiri tidak dianggap orang
const uint32_t ABAIKAN_RADAR_MS = 8000;  // bawaan pabrik radar menahan OUT selama 5 detik
const uint32_t SELANG_CATAT_MS = 30000;
const uint32_t SELANG_ULANG_MS = 10000;
const uint32_t TAHAN_TOMBOL_MS = 3000;
const uint32_t LAMA_PORTAL_DETIK = 180;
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
  bool lampu, pir, radar;
};

QueueHandle_t antrean;
QueueHandle_t terkini;  // hanya memuat bacaan terbaru, untuk tampilan langsung
Preferences simpanan;
volatile bool faseDiam = false;
volatile bool mintaPortal = false;

// Hasil satu sesi uji sensor, dalam milidetik.
struct CatatanSesi {
  uint32_t deteksiTerakhir, terlamaKosong, terdeteksi;

  void catat(bool ada, uint32_t kini, uint32_t selang) {
    if (ada) {
      deteksiTerakhir = kini;
      terdeteksi += selang;
    }
    terlamaKosong = max(terlamaKosong, kini - deteksiTerakhir);
  }

  void tampil(const char* nama) const {
    Serial.printf(
      "  %s: terdeteksi %lu dtk, terlama kosong %lu dtk\n", nama,
      (unsigned long)(terdeteksi + 999) / 1000, (unsigned long)terlamaKosong / 1000
    );
  }
};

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

String susunIsi(const Bacaan* daftar, int jumlah) {
  String isi = "{\"bacaan\":[";
  for (int i = 0; i < jumlah; i++) {
    const Bacaan& b = daftar[i];
    char satu[128];
    snprintf(
      satu, sizeof satu,
      "%s{\"waktu\":%lu,\"lampu\":%s,\"cahaya\":%u,\"detik_kosong\":%lu,\"sudut\":%u,\"pir\":%s,\"radar\":%s}",
      i ? "," : "", (unsigned long)b.waktu, b.lampu ? "true" : "false", b.cahaya,
      (unsigned long)b.detikKosong, b.sudut, b.pir ? "true" : "false", b.radar ? "true" : "false"
    );
    isi += satu;
  }
  return isi + "]}";
}

bool kirim(const Bacaan* daftar, int jumlah) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  http.useBuiltinCACertBundle();
  if (!http.begin(ALAMAT)) return false;
  http.setTimeout(15000);
  http.addHeader("content-type", "application/json");
  http.addHeader("x-layu-key", KUNCI_ALAT);
  const int kode = http.POST(susunIsi(daftar, jumlah));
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

// Berjalan terpisah supaya sensor dan servo tetap bekerja selama halaman WiFi terbuka.
void tugasJaringan(void*) {
  static WiFiManager wm;
  static NetworkClientSecure soket;
  static PubSubClient mqtt(soket);

  WiFi.mode(WIFI_STA);
  configTime(0, 0, "id.pool.ntp.org", "time.google.com");
  wm.setDebugOutput(false);
  wm.setConnectTimeout(20);
  wm.setConfigPortalTimeout(LAMA_PORTAL_DETIK);
  wm.setAPCallback([](WiFiManager*) {
    Serial.println("Halaman WiFi terbuka: sambungkan HP ke WiFi LAYU, buka http://192.168.4.1");
  });
  soket.useBuiltinCACertBundle();
  mqtt.setServer("broker.emqx.io", 8883);

  uint32_t cobaTerakhir = 0;
  for (;;) {
    if (mintaPortal || WiFi.status() != WL_CONNECTED) {
      if (mintaPortal) wm.startConfigPortal("LAYU", SANDI_PORTAL);
      else wm.autoConnect("LAYU", SANDI_PORTAL);
      mintaPortal = false;
      continue;
    }
    if (!mqtt.connected() && (!cobaTerakhir || millis() - cobaTerakhir >= SELANG_ULANG_MS)) {
      const bool berhasil = mqtt.connect(KODE_ALAT);
      cobaTerakhir = millis();
      Serial.printf("MQTT %s (%d)\n", berhasil ? "tersambung" : "gagal", mqtt.state());
    }
    mqtt.loop();
    Bacaan b;
    // Disimpan di broker supaya web yang baru dibuka langsung mendapat keadaan terakhir.
    if (xQueueReceive(terkini, &b, pdMS_TO_TICKS(200)) == pdTRUE && mqtt.connected()) {
      mqtt.publish(KODE_ALAT, susunIsi(&b, 1).c_str(), true);
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_GERAK, INPUT_PULLDOWN);
  pinMode(PIN_RADAR, INPUT_PULLDOWN);
  pinMode(PIN_TOMBOL, INPUT_PULLUP);
  ledcAttach(PIN_SERVO, 50, 16);
  tulisServo();
  lampu = bacaCahaya() > BATAS_NYALA;

  terkini = xQueueCreate(1, sizeof(Bacaan));
  bool siap = terkini && xTaskCreate(tugasJaringan, "jaringan", 12288, nullptr, 1, nullptr) == pdPASS;

  if (MODE_UJI) {
    Serial.println("MODE UJI: 1 menit menjadi 3 detik, data tidak direkam.");
  } else {
    // Fase terakhir disimpan supaya bunga tetap diam jika alat menyala ulang tanpa WiFi.
    simpanan.begin("layu");
    faseDiam = simpanan.getBool("diam", false);

    antrean = xQueueCreate(MAKS_ANTREAN, sizeof(Bacaan));
    siap = siap && antrean && xTaskCreate(tugasKirim, "kirim", 12288, nullptr, 1, nullptr) == pdPASS;
  }
  if (!siap) {
    Serial.println("Memori tidak cukup, menyala ulang.");
    delay(5000);
    ESP.restart();
  }
}

void loop() {
  static uint32_t sebelumnya = millis(), deteksiTerakhir = millis();
  static uint32_t turunTerakhir = 0, bungaBergerak = 0;
  static uint32_t lampuSama = 0, catatTerakhir = 0, tampilTerakhir = 0, tombolLepas = 0;
  static bool sesiJalan = false;
  static uint32_t sesiMulai = 0;
  static CatatanSesi sesiPir, sesiGabungan;

  const int cahaya = bacaCahaya();
  const uint32_t kini = millis();
  const uint32_t selangMs = kini - sebelumnya;
  const float selang = selangMs / 1000.0f;
  sebelumnya = kini;

  if (digitalRead(PIN_TOMBOL)) tombolLepas = kini;
  else if (kini - tombolLepas >= TAHAN_TOMBOL_MS) mintaPortal = true;

  const bool terang = cahaya > (lampu ? BATAS_MATI : BATAS_NYALA);
  if (terang == lampu) {
    lampuSama = kini;
  } else if (kini - lampuSama >= LAMPU_STABIL_MS) {
    lampu = terang;
  }

  const bool pir = digitalRead(PIN_GERAK), radar = digitalRead(PIN_RADAR);
  // Radar bisa melihat bunga yang tegak perlahan, sedangkan PIR tidak.
  const bool adaOrang = (pir && kini - turunTerakhir >= ABAIKAN_GERAK_MS)
                        || (radar && kini - bungaBergerak >= ABAIKAN_RADAR_MS);
  if (adaOrang) deteksiTerakhir = kini;
  const float detikKosong = (kini - deteksiTerakhir) / 1000.0f * PERCEPATAN;

  gerak = gerakBerikutnya(gerak, lampu, detikKosong, selang * PERCEPATAN);
  const float tujuan = faseDiam || sesiJalan ? 0 : gerak.sudut;
  if (tujuan > sudutServo) turunTerakhir = kini;
  if (tujuan != sudutServo) bungaBergerak = kini;
  sudutServo += constrain(tujuan - sudutServo, -LAJU_SERVO * selang, LAJU_SERVO * selang);
  tulisServo();

  if (MODE_UJI && Serial.available()) {
    const String ketikan = Serial.readStringUntil('\n');
    if (ketikan.startsWith("s")) {
      sesiJalan = true;
      sesiMulai = kini + SESI_SIAP_MS;
      sesiPir = sesiGabungan = {sesiMulai, 0, 0};
      Serial.println("SESI: bersiap 1 menit.");
    } else {
      const int pulsa = ketikan.toInt();
      pulsaManual = pulsa >= 500 && pulsa <= 2500 ? pulsa : 0;
    }
  }

  const int32_t sesiMs = kini - sesiMulai;  // negatif selama bersiap
  if (sesiJalan && sesiMs >= 0) {
    sesiPir.catat(pir, kini, selangMs);
    sesiGabungan.catat(pir || radar, kini, selangMs);
    if (sesiMs >= (int32_t)SESI_LAMA_MS) {
      sesiJalan = false;
      Serial.println("SESI SELESAI");
      sesiPir.tampil("PIR");
      sesiGabungan.tampil("PIR dan radar");
    }
  }

  const Bacaan b = {
    (uint32_t)time(nullptr), (uint32_t)detikKosong, (uint16_t)cahaya, (uint8_t)lroundf(sudutServo), lampu,
    pir, radar
  };
  // Selain berkala, perubahan langsung dicatat supaya menitnya tepat.
  const bool berubah = b.lampu != dicatat.lampu || abs(b.sudut - dicatat.sudut) >= 10
                       || (adaOrang && dicatat.detikKosong >= 60);
  if (!MODE_UJI && b.waktu >= WAKTU_TERAWAL && b.waktu > dicatat.waktu
      && (berubah || kini - catatTerakhir >= SELANG_CATAT_MS)) {
    catat(b);
    catatTerakhir = kini;
  }

  if (kini - tampilTerakhir >= 1000) {
    tampilTerakhir = kini;
    if (b.waktu >= WAKTU_TERAWAL) xQueueOverwrite(terkini, &b);
    Serial.printf(
      "cahaya %d | lampu %s | PIR %s | radar %s | kosong %lu dtk | sudut %d%s", cahaya,
      lampu ? "nyala" : "mati", pir ? "ada" : "-", radar ? "ada" : "-", (unsigned long)b.detikKosong,
      b.sudut, faseDiam ? " (fase diam)" : ""
    );
    if (sesiJalan) Serial.printf(" | sesi %ld dtk", (long)sesiMs / 1000);
    if (pulsaManual) Serial.printf(" | servo disetel %d", pulsaManual);
    Serial.printf(
      " | WiFi %s | jam %s", WiFi.status() == WL_CONNECTED ? "tersambung" : "putus",
      b.waktu >= WAKTU_TERAWAL ? "siap" : "belum"
    );
    if (!MODE_UJI) Serial.printf(" | antrean %u", (unsigned)uxQueueMessagesWaiting(antrean));
    Serial.println();
  }
}
