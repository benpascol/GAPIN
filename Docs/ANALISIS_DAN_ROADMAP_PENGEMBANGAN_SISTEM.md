# 📊 ANALISIS MENYELURUH & ROADMAP PENGEMBANGAN SISTEM GAPIN
**Gardu Pintar Integrasi Telemetri IoT SCADA — PLN UP3 Mojokerto**
*Dokumentasi Resmi Integrasi: Hardware, Firmware, Pelaporan Rekonsiliasi, Backend, & Mobile App*
*Tanggal Pemutakhiran: 21 September 2026*

---

## 🧭 EXECUTIVE SUMMARY & PANDUAN MENGATASI "OVERWHELM"
Pengembangan sistem GAPIN saat ini telah berhasil menyelesaikan fondasi kritis:
1. **Hardware & PCB:** Lulus uji DRC 100%, jalur komunikasi diverifikasi sinkron.
2. **Konektivitas Cloud:** Berhasil migrasi ke private broker EMQX Cloud Serverless (MQTTS TLS 8883).
3. **Web Dashboard:** Tampilan modular multi-page bertema *Bright PLN Corporate*, kalkulasi NEMA & IEEE C57.91 aktif.

Untuk mengeliminasi rasa *overwhelm*, seluruh pekerjaan lanjutan dipetakan ke dalam **4 Pilar Modular Bertahap (Step-by-Step)**:
```
[ PILAR 1: FIRMWARE EDGE ] ──► [ PILAR 2: PELAPORAN & EXCEL ] ──► [ PILAR 3: BACKEND HOSTING ] ──► [ PILAR 4: ANDROID APP ]
(Anti-Macet & Adaptive)        (Rekonsiliasi Trafo vs Billman)    (Mandiri Tanpa Laptop)         (Integrasi Real MQTT)
```

---

## 🔍 BAGIAN 1: REKAPITULASI AUDIT HARDWARE & TRANSCEIVER RS485

### 1. Definisi & Arah Sinyal Pin Transceiver (MAX485 / SP3485)
Penamaan pin transceiver dilihat dari sudut pandang IC transceiver RS485:
- **DI (Driver Input):** Kaki *input* pemancar. Menerima serial TTL dari mikrokontroler untuk dipancarkan ke jalur kabel diferensial A & B.
  - **Koneksi:** ESP32 TX2 (GPIO 17) $\longrightarrow$ Pin DI MAX485.
  - **Netlist PCB:** Label `RS485_TX` $\rightarrow$ **100% TEPAT & BENAR**.
- **RO (Receiver Output):** Kaki *output* penerima. Mengeluarkan data diferensial bus A & B yang telah diubah ke TTL menuju mikrokontroler.
  - **Koneksi:** Pin RO MAX485 $\longrightarrow$ ESP32 RX2 (GPIO 16).
  - **Netlist PCB:** Label `RS485_RX` $\rightarrow$ **100% TEPAT & BENAR**.
- **DE & RE (Driver & Receiver Enable):** Kontrol arah alir half-duplex. Dijumper ke GPIO 4.
  - **Netlist PCB:** Label `RS485_DE_RE` $\rightarrow$ **100% TEPAT & BENAR**.

### 2. Keputusan Desain Fisik & Panel Lapangan (No PCB Re-Fabrication)
1. **Pertahankan PCB Manufaktur Saat Ini:** Tidak perlu mencetak ulang PCB. Jalur tembaga, proteksi kapasitor Elco 100µF, dan terminal screw sudah 100% benar.
2. **Larangan Push Button di Pintu Luar Panel:** Menghindari pelanggaran standar outdoor IP54/IP65 (mencegah kebocoran air hujan dan vandalisme).
3. **Standar Kontrol Operasional PLN:**
   - Pemutus Daya: Menggunakan **Mini MCB DIN-Rail 2A** di dalam panel.
   - Indikator Visual: Menggunakan **Door Pilot Lamp LED 22mm (IP65)** di pintu luar panel.
   - Remote Restart: Menggunakan fitur **Downlink MQTT** (`ESP.restart()`) dari web dashboard.
4. **Pembersihan Sirine:** Fitur audio horn/sirine telah dihapus total dari WebApp dan dokumentasi.

---

## 📶 BAGIAN 2: ANALISIS BANDWIDTH EMQX CLOUD & STRATEGI TELEMETRI

### 1. Klarifikasi Batas EMQX Serverless Free Tier
- **1,000 Sessions:** Kapasitas hingga 1.000 koneksi perangkat secara simultan (bersamaan), bukan batas kuota pesan. GAPIN baru memakai 2 koneksi (ESP32 + Backend).
- **1,000 TPS:** Kapasitas pemrosesan hingga 1.000 transaksi/pesan per detik.
- **Batas Kuota Sebenarnya:** **1 GB Data Traffic / bulan** dan **1 Juta Session Minutes / bulan**.

### 2. Komparasi Konsumsi Bandwidth per Bulan (Ukuran Payload GAPIN: ~230 bytes)

| Interval Pengiriman | Pesan / Hari | Pesan / Bulan | Total Bandwidth / Bulan | Status Kuota Free (1 GB) |
| :--- | :---: | :---: | :---: | :---: |
| **Tiap 1 Detik (1s)** | 86.400 | ~2,59 Juta | **~1,78 GB** | ❌ **Jebol / Kena Biaya Tambahan** |
| **Tiap 5 Detik (5s)** | 17.280 | ~518 Ribu | **~357 MB** | 🟡 Aman (Terpakai 35%) |
| **Tiap 10 Detik (10s)** *(Rekomendasi)* | 8.640 | ~259 Ribu | **~178 MB** | 🟢 **Sangat Aman (Terpakai 17.8%)** |
| **Tiap 15 Detik (15s)** | 5.760 | ~172 Ribu | **~119 MB** | 🟢 **Super Hemat (Terpakai 11.9%)** |

### 3. Konsep "Adaptive Real-Time & Report by Exception"
- **Normal State:** Mengirim data rutin tiap **10–15 detik** untuk rekaman tren dan time-series.
- **Event-Driven State:** Jika terdeteksi anomali (suhu melonjak $\Delta T > 3^\circ\text{C}$, drop tegangan $\Delta V > 10\text{V}$, atau status K3 overheat), payload langsung dikirimkan **detik itu juga (0 delay)** tanpa menunggu sisa waktu interval.
- **Hasil:** Respon operator tetap secepat kilat (instan), tetapi bandwidth bulanan hanya terpakai belasan persen.

---

## 🛡️ BAGIAN 3: ARSITEKTUR SELF-HEALING FIRMWARE (ANTI-MACET 4 LAPIS)

Untuk menjamin modul di tiang listrik tidak pernah mogok permanen tanpa memerlukan kehadiran teknisi:
1. **Lapis 1 (Auto-NETOPEN Check):** Verifikasi status registrasi IP seluler sebelum publish; jalankan `AT+NETOPEN` otomatis jika sesi BTS Telkomsel terlepas.
2. **Lapis 2 (Reset MQTT Stack):** Eksekusi `AT+CMQTTSTOP` $\to$ `AT+CMQTTSTART` jika transmisi gagal 3x berturut-turut untuk membersihkan memori internal modem.
3. **Lapis 3 (Hard Power Cycle Modem via GPIO 12 PWK):** Tarik pin PWK ke LOW selama 2.5 detik jika koneksi internet terputus lebih dari 2 menit (mematikan daya modem secara fisik lalu menghidupkannya kembali).
4. **Lapis 4 (ESP32 Hardware Watchdog Timer):** Aktifkan WDT internal ESP32 (timeout 60 detik). Jika MCU mengalami freeze/lockup di pembacaan serial, MCU otomatis reboot mandiri (`ESP.restart()`).

---

## 📋 BAGIAN 4: ROADMAP LENGKAP & DETAIL FITUR LANJUTAN

### 🟢 PILAR 1: Pembaruan Firmware ESP32 (`main.cpp`) & Redesain PCB Rev 2 — [SELESAI ✅]
- [x] Ubah default interval telemetri menjadi 10 detik (aktif di commit `8d541e4`).
- [x] Terapkan sensor delta trigger (bypass interval saat ada perubahan fasa/suhu drastis) (aktif di commit `8d541e4`).
- [x] Tanamkan 4 Lapis Self-Healing Watchdog (NETOPEN guard, MQTT reset, GPIO 12 PWK cycle, WDT) (aktif di commit `8d541e4`).
- [x] Terapkan dial USSD cek nomor Telkomsel dan handler downlink remote `RESET_QUOTA` (aktif di commit `b15bb85`).
- [x] Redesain PCB GAPIN Rev 2: Koreksi pitch ESP32 $25.40\text{ mm}$, MAX485 $41.00\text{ mm}$, RTC 4-pin, DFM drill $1.15\text{ mm}$/pad $1.95\text{ mm}$, dan teardrops (0 DRC error).
- [x] Kompilasi PlatformIO ESP32 100% SUCCESS (RAM 7.0%, Flash 26.6%).

---

### 🟡 PILAR 2: Fitur Pelaporan `/laporan` & Rekonsiliasi Excel (`.xlsx`) — [BERIKUTNYA]
Halaman `/laporan` saat ini baru memiliki ekspor PDF dan CSV sederhana. Kebutuhan vital operasional PLN adalah **Rekonsiliasi Energi Gardu vs Billman / ULP**:

#### Spesifikasi Buku Kerja Excel (.xlsx Resmi PLN):
Buku kerja Excel yang dihasilkan otomatis oleh webapp akan memiliki **4 Lembar Kerja (Sheets)**:

1. **Sheet 1: Rekonsiliasi Neraca Energi & Analisis Susut (Losses):**
   - **Tujuan:** Mengetahui selisih energi yang disalurkan trafo gardu terhadap energi yang tercatat dibeli/dibayar pelanggan (data Billman).
   - **Formulasi Perhitungan:**
     $$\text{Energi Susut (Losses)} = kWh_{\text{Gardu (Trafo)}} - kWh_{\text{Billman (Pelanggan)}}$$
     $$\text{Persentase Susut (\%)} = \left( \frac{kWh_{\text{Gardu}} - kWh_{\text{Billman}}}{kWh_{\text{Gardu}}} \right) \times 100\%$$
   - **Klasifikasi Kondisi:**
     - $\text{Losses} \le 5\%$ : **NORMAL (Efisiensi Jaringan Baik)**
     - $5\% < \text{Losses} \le 10\%$ : **WASPADA (Perlu Pengecekan Drop Tegangan / Saluran Rumah Tangga)**
     - $\text{Losses} > 10\%$ : **KRITIS (Indikasi Sambungan Liar / Pencurian Listrik / PJU Non-Meter)**
   - **Kolom Input & Rekap:**
     `ID Gardu` | `Nama Gardu` | `Bulan/Periode` | `Total kWh Trafo (GAPIN)` | `Total kWh Pelanggan (Billman)` | `Selisih kWh` | `% Losses` | `Status Rekonsiliasi` | `Keterangan Tindak Lanjut`

2. **Sheet 2: Rekapitulasi Beban Shift (WBP vs LWBP):**
   - Jam WBP (Waktu Beban Puncak: 17:00 - 22:00 WIB) vs LWBP (Luar Waktu Beban Puncak: 22:00 - 17:00 WIB).
   - Arus puncak per fasa ($I_R, I_S, I_T$), Penjumlahan Vektoral Arus Netral ($I_N$), % Pembebanan Trafo terhadap rating kVA, dan tegangan regulasi.

3. **Sheet 3: Jurnal Digital Logbook Operator:**
   - Riwayat catatan inspeksi regu Yantek yang diinput di web (`Waktu`, `Nama Operator/Regu`, `Kategori Kegiatan`, `Uraian Temuan`).

4. **Sheet 4: Raw Time-Series Data (Audit Log):**
   - Data mentah seluruh rekaman telemetri dari database SQLite (Voltase 3-fasa, Arus 3-fasa, Suhu IR kabel R/S/T & ruang, daya semu, unbalance NEMA, kode status).

---

### 🟠 PILAR 3: Strategi Backend & Hosting (Lepas Ketergantungan Laptop)
Saat ini backend Node.js masih dijalankan manual di laptop lokal (`localhost:5000`). Untuk operasional 24/7 mandiri:

1. **Fase Meja Uji (Bench Test Saat Ini):**
   - Tetap gunakan laptop lokal port 5000. Komunikasi webapp & backend sudah aman via WiFi lokal / internet.
2. **Fase Uji Lapangan (Field Pilot):**
   - **Opsi A (Cloud VPS Murah):** Deploy container backend ke Cloud VPS (seperti DigitalOcean, Biznet GIO, atau AWS Lightsail - biaya ~Rp 80.000/bulan). Backend online 24 jam nonstop tanpa perlu laptop hidup.
   - **Opsi B (Server On-Premise PLN):** Pasang backend di mini-PC / server lokal kantor ULP Mojokerto dengan alokasi IP lokal / VPN internal PLN.
   - **Opsi C (Free Serverless Container):** Deploy backend ke Railway / Render / Google Cloud Run yang terhubung ke database cloud PostgreSQL gratis (Supabase / Neon).

---

### 🔵 PILAR 4: Integrasi & Pembenahan Aplikasi Mobile Android (`Code/aplikasi`)
Aplikasi mobile berbasis Jetpack Compose sudah memiliki komponen UI dasar, namun masih menggunakan generator simulasi acak (`startSimulationEngine`).

1. **Integrasi Data Riil:**
   - Ganti engine simulasi di `GapinViewModel.kt` dengan koneksi langsung ke backend REST API (`/api/telemetry/latest`) atau Paho MQTT Android client ke EMQX Serverless.
2. **Penyelarasan Tampilan (UI Polish):**
   - Sesuaikan palet warna dengan Official Bright PLN Corporate Theme (Putih, Biru PLN `#005999`, Kuning `#F5A623`).
   - Tampilkan kartu 2x2 identik dengan web: Tegangan F-N, Arus & Arus Netral Kirchhoff, Suhu Kabel IR 3-fasa, dan Total Daya.
3. **Notifikasi Alarm K3 Push:**
   - Memberikan notifikasi getar/suara di HP teknisi jika terjadi alarm overheat kabel ($T > 70^\circ\text{C}$) atau trip gardu.

---

## 📌 RANGKUMAN URUTAN EKSEKUSI (ACTIONABLE STEPS)

```
[LANGKAH 1]  ✅ Dokumentasikan arsitektur ini ke Docs & WHITEBOARD.md.
    │
[LANGKAH 2]  👉 Update Firmware main.cpp:
                 - Interval default 10 detik.
                 - Adaptive event trigger.
                 - 4-Layer Self-Healing Watchdog.
    │
[LANGKAH 3]  👉 Ekspor Excel .xlsx Resmi PLN di Halaman /laporan:
                 - Tambahkan tombol "Unduh Excel (.xlsx)".
                 - Buat template Sheet Rekonsiliasi Gardu vs Billman + Logbook Shift.
    │
[LANGKAH 4]  👉 Integrasi Mobile Android App (Jetpack Compose) ke Live Data.
    │
[LANGKAH 5]  👉 Persiapan Deployment Backend ke Server Mandiri / Cloud VPS.
```
*(Dokumen ini merupakan panduan strategis resmi proyek GAPIN agar proses iterasi tetap terarah, terukur, dan tidak menimbulkan beban pikiran bagi tim pengembang).*
