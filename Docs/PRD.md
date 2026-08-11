Berikut adalah dokumen penjelasan menyeluruh mengenai rancangan sistem **NODE** (Sistem Monitoring Gardu Pintar)

---

# Dokumentasi Proyek: Sistem Monitoring Gardu Pintar (NODE)

## 1. Konsep Perangkat (Arsitektur Sistem)

Sistem **NODE** dirancang sebagai *Remote Terminal Unit* (RTU) atau *IoT Gateway* otonom yang berfungsi untuk menjembatani dua lapis jaringan komunikasi:

* **Lapisan Akuisisi (Lokal):** Berkomunikasi dengan kWh meter di dalam gardu distribusi menggunakan protokol standar industri **Modbus RTU** melalui antarmuka fisik **RS485**.
* **Lapisan Transmisi (Telekomunikasi):** Mengonversi data kelistrikan mentah menjadi format **JSON**, kemudian memublikasikannya secara *real-time* ke peladen terpusat menggunakan protokol **MQTT** melalui jaringan seluler **4G LTE**.

Sistem ini ditargetkan untuk instalasi *headless* (tanpa campur tangan operator secara langsung) pada infrastruktur kelistrikan yang tersebar, seperti pada gardu distribusi utama di wilayah operasional Malang Raya dan Kota Batu.

---

## 2. Spesifikasi Perangkat Keras (Bill of Materials)

Komponen yang digunakan merupakan perangkat kelas industri yang menjamin stabilitas dalam jangka panjang.

| Kategori | Nama Komponen | Spesifikasi & Lembar Data (Datasheet) |
| --- | --- | --- |
| **Mikrokontroler** | **ESP32-WROOM-32U** | *Dual-core*, 240MHz, SRAM 520KB. Varian "U" mendukung konektor U.FL untuk antena eksternal pemeliharaan lokal. |
| **Modem Seluler** | **SIMCom A7670C** | LTE Cat-1. Konsumsi daya rendah, mendukung *stack* TCP/IP dan MQTT terintegrasi via *AT Commands*. |
| **Konverter RS485** | **Modul XY-017** | Menggunakan IC **SP3485** (3.3V) dengan sirkuit *Auto-Direction*. |
| **Modul Waktu (RTC)** | **DS3231** | *Temperature Compensated Crystal Oscillator* (TCXO). Akurasi tinggi di suhu ekstrem gardu (I2C). |
| **Sensor Suhu (Baru)**| **SHT31** | Sensor suhu & kelembaban presisi tinggi (I2C). Dipakai untuk membaca *ambient temperature* di dalam gardu secara independen. |
| **Catu Daya** | **MeanWell LRS-35-5** | SMPS 5V/7A. Mampu menahan lonjakan arus (*Tx Burst Current*) modem 4G hingga 3A. |

---

## 3. Topologi Pengkabelan (Sinyal & Logika)

Untuk tahap pengujian purwarupa dan perancangan PCB, ESP32 memanfaatkan *Multiplexing* untuk mencegah tabrakan data antara bacaan meter, modem, dan sensor.

| Modul Eksternal | Pin Modul | Pin ESP32 (Fungsi) | Keterangan Jalur Komunikasi |
| --- | --- | --- | --- |
| **XY-017 (RS485)** | RXD | GPIO 16 (RX2) | UART 2 (Menerima balasan dari Meter) |
|  | TXD | GPIO 17 (TX2) | UART 2 (Mengirim *request* ke Meter) |
| **A7670C (Modem)** | TXD / TX | GPIO 4 | UART 1 (Menerima respons Jaringan) |
|  | RXD / RX | GPIO 5 | UART 1 (Mengirim instruksi *AT Command*) |
| **DS3231 (RTC)** | SDA | GPIO 21 | I2C *Data Line* (Bus I2C Utama) |
|  | SCL | GPIO 22 | I2C *Clock Line* (Bus I2C Utama) |
| **SHT31 (Suhu)** | SDA | GPIO 21 | I2C *Data Line* (Paralel dengan RTC) |
|  | SCL | GPIO 22 | I2C *Clock Line* (Paralel dengan RTC) |

> **Catatan Fisik:** Pin `A+` dan `B-` pada modul XY-017 disambungkan secara langsung ke terminal port komunikasi (RS485) pada unit kWh meter. Karena I2C adalah sistem *bus*, SDA dan SCL milik RTC dan SHT31 disambung secara paralel ke pin GPIO 21 & 22 milik ESP32.

---

## 4. Alur Pemrosesan Data (Data Pipeline)

Proses akuisisi dan transmisi tidak sekadar memindahkan bit, melainkan menerapkan prinsip ontologi *Data Lineage* dan *Multi-Dimensional Time-Series*. Siklus pembacaan berjalan dengan tahapan berikut:

1. **Pemicuan (Triggering):** Modul RTC DS3231 memberikan interupsi presisi kepada ESP32. Waktu ini menjadi dasar *timestamp* utama (`sampled_at`).
2. **Akuisisi Modbus (3-Fasa Tanpa Netral):** ESP32 bertindak sebagai *Master*, mengirimkan request ke kWh meter (*Slave*) via modul XY-017. Sesuai arahan metrologi, pembacaan tegangan dan arus difokuskan HANYA pada Fasa R, S, dan T (mengabaikan pembacaan fasa Netral/N).
3. **Pembentukan Konteks (Lineage):** ESP32 menggabungkan data observasi listrik dengan metadata (device_id, boot_id, sequence_no, versi CT).
4. **Penanda Kualitas (Quality Gating) Edge:** ESP32 mengaudit komunikasi lokal. Jika CRC Modbus gagal, dilabeli `INVALID` atau `TIMEOUT`.
5. **Pembentukan Payload & Transmisi:** Data diformat menjadi JSON berstruktur kanonik lalu dikirim melalui MQTT via modem 4G LTE. Topik: `gardu/meter/data`
6. **Jalur Suhu Independen (Bypass):** Data dari sensor SHT31 (Suhu & Kelembaban) di-paketkan menjadi JSON kecil yang *ringan* dan dikirim via topik terpisah (contoh: `gardu/meter/temp`). Data ini TIDAK akan dimasukkan ke dalam PostgreSQL (Data Lineage Historis), melainkan langsung di-*subscribe* oleh *Web Dashboard UI* (Next.js) sebagai alarm *real-time* pencegahan panas berlebih (Overheat) pada gardu.
7. **Ingestion Server:** Saat diterima *broker*, data listrik (Topik Data) diforward ke Ingestion Server untuk dicatat *latency*-nya lalu disimpan ke PostgreSQL.

---

## 5. Tumpukan Teknologi (Tech Stack)

* **Lingkungan Pengembangan Firmware (C/C++):** PlatformIO (VS Code) menggunakan pustaka *TinyGSM*, *ModbusMaster*, *ArduinoJson*.
* **Protokol Transmisi:** MQTT.
* **Arsitektur Basis Data:** PostgreSQL (Khusus data metrologi 3-Fasa dan Lineage).
* **Perangkat Lunak (Antarmuka Pemantauan):** Next.js (SSR) & Tailwind CSS, dengan fungsi *Custom API/Websocket* untuk langsung merender Data Suhu independen ke layar (*Localhost / Production Server*).
* **Desain Perangkat Keras (EDA):** **KiCad 8.0+** untuk mendesain Skematik (SCH) dan Papan Sirkuit Cetak (PCB Layout).

---

## 6. Integrasi Machine Learning (ML Strategy)

Sistem ML Engine Python kita (dikembangkan custom, lepas dari sistem localhost dummy) akan dilatih khusus menggunakan data 3-Fasa asli dari PostgreSQL.

1. **Fase Awal (Unsupervised):** Implementasi model *Isolation Forest* untuk mempelajari pola beban 3-Fasa gardu.
2. **Fase Lanjutan (Supervised):** Menggunakan *XGBoost* untuk klasifikasi gangguan spesifik berdasarkan riwayat tegangan/arus RST.

---

## 7. Tahapan Implementasi & Eksekusi (Roadmap)

1. **Fase 0 - Desain Konseptual:** Penyelarasan PRD dan arsitektur (Selesai).
2. **Fase 1 - Proof of Concept (PoC) Meja Kerja:** Merakit purwarupa lokal dengan ESP32, RTC DS3231, SHT31, dan Modul RS485 XY-017 pada *breadboard*. Fokus ekstraksi Modbus dan sensor.
3. **Fase 2 - Uji Transmisi Seluler:** Integrasi modem LTE (A7670C) via MQTT.
4. **Fase 3 - Backend, Dashboard & ML (Custom):** Mengganti sistem *dummy localhost* saat ini dengan Ingestion Next.js kita sendiri dan ML Engine khusus (Python).
5. **Fase 4 - Desain PCB Hardware (KiCad):** Mentransformasi rangkaian *breadboard* acak-acakan menjadi papan PCB ringkas sekelas *industrial controller*. Meliputi pembuatan skematik, penataan komponen (*routing*), hingga *export* Gerber File untuk manufaktur pabrik PCB (misal JLCPCB/PCBWay).
6. **Fase 5 - Pilot Deployment (Burn-in Period):** Mengunci PCB di kotak panel (Enclosure) IP66 dan memasangnya di gardu listrik nyata.
7. **Fase 6 - Eksekusi Pipeline Analitik:** Eksekusi XGBoost dari tabel `ml_feature_snapshot`.

---

## 8. Struktur Payload JSON

### A. Payload Utama (Metrologi 3-Fasa ke PostgreSQL)
Topik: `gardu/meter/data`
*Note: Tidak ada parameter N (Netral).*

```json
{
  "schema_version": "1.0",
  "message_id": "GARDU-MJK-001-BOOT42-000182731",
  "device_id": "GARDU-MJK-001",
  "boot_id": "BOOT42",
  "sequence_no": 182731,
  "sampled_at": "2026-08-04T08:10:00+07:00",
  "sent_at": "2026-08-04T08:10:04+07:00",
  "observations": [
    {
      "parameter": "VOLTAGE",
      "phase": "R",
      "scope": "PHASE_TO_PHASE",
      "engineering_value": 398.2,
      "unit": "V",
      "quality": "VALID"
    },
    {
      "parameter": "CURRENT",
      "phase": "S",
      "scope": "SINGLE_PHASE",
      "engineering_value": 145.2,
      "unit": "A",
      "quality": "VALID"
    }
  ],
  "communication": {
    "modbus_status": "OK",
    "rssi_dbm": -73
  }
}
```

### B. Payload Independen (Suhu ke UI Dashboard Langsung)
Topik: `gardu/meter/temp`

```json
{
  "device_id": "GARDU-MJK-001",
  "ambient_temp_c": 38.6,
  "humidity_rh": 55.2,
  "alert_status": "NORMAL"
}
```
