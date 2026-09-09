# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP, Pengujian Meja Uji (Bench Test) & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode Firmware `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Backend Service `Code/backend/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`, Docs `Docs/`.
> **Dokumentasi Masalah Resmi:** [`Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md`](file:///D:/Hooh_Lah/PLN/Gapin/Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md) *(Single Source of Truth 4 Dimensi: Hardware, Firmware, Jaringan, Software)*.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan di meja uji. *(Status: ACHIEVED - Modbus 0x00, Suhu R & T Ready, Fasa S tahap cek kabel)*
> 2. Desain PCB 2-Layer lulus DRC 100%, orientasi J9 & footprint J10/C2 verified, siap difabrikasi. *(Status: ACHIEVED - Pascol)*
> 3. Power Supply 5V 3A terverifikasi sanggup menahan burst 2A transmisi 4G LTE & menyelesaikan masalah overheating ESP32. *(Status: ACHIEVED - Pascol)*
> 4. Kartu SIM fisik terkonfirmasi & aktif: **Telkomsel Prabayar 3GB (APN `internet`)** untuk akses data publik, dengan tetap mempertahankan arsitektur SIM M2M untuk gardu internal. *(Status: ACHIEVED - Pascol)*
> 5. Format Payload JSON Level 1 (Short Keys) dan penyelarasan topik `gapin/gardu/G01/telemetry` disepakati bersama. *(Status: ACHIEVED)*
> 6. Tampilan Webapp & Android App mengadopsi **Official Bright PLN Corporate Theme** serta modul Ingestion MQTT WebSocket terpasang. *(Status: ACHIEVED)*
> 7. End-to-End Live Ingestion 4G: Mengalirkan data sensor riil ESP32 via modem A7670C langsung ke broker EMQX publik & terverifikasi live di MQTTX Client. *(Status: ACHIEVED - Pascol)*
> 8. Backend Data Engine & Cloud Storage: REST API Server Express (Port 5000), Dual-Database (PostgreSQL & SQLite), background MQTT Collector, dan integrasi Google Drive OAuth2 Backup. *(Status: ACHIEVED - Alfiola)*

### 🚀 Immediate Action Plan (Langkah Segera):
1. **Backend Ingestion (Alfiola & Team):** Jalankan `npm install` dan hidupkan service `node server.js` di `Code/backend/` untuk mulai mengumpulkan data MQTT dari ESP32 ke database SQLite/PostgreSQL.
2. **Webapp Realtime (Team):** Jalankan Next.js webapp (`npm run dev`) dan verifikasi penerimaan payload langsung di dashboard visual `localhost:3000` beserta tombol status Google Drive.
3. **Hardware Sensor (Pascol):** Cek fisik kabel jumper sensor suhu Fasa S (`0x5B`) di kolom 30/31 breadboard agar trio pembacaan R, S, T terbaca lengkap.
4. **Modbus Load Test (Pascol):** Pasang kabel RS485 A/B ke KWH Meter Fort FCN3000 untuk pengujian pembacaan tegangan & arus nyata.

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip evolusi pemikiran tim.*

### [Status: SELESAI] Backend Service, Dual Database Engine (PostgreSQL/SQLite) & Google Drive Backup Sync
- **Tanggal & Inisiator:** `[09-09-2026]` - Alfiola
- **Hasil & Keputusan:** **[SELESAI / CODE MERGED]**
  - **Arsitektur Service:** Menambahkan folder `Code/backend/` berbasis Node.js Express (Port 5000).
  - **Dual Database Engine (`db.js`):** Mendukung **PostgreSQL** untuk lingkungan produksi / Mini PC PLN (otomatis membuat tabel `gardu_telemetry` dengan indexing waktu), serta fallback **SQLite** (`gapin_telemetry.db`) untuk kemudahan development lokal.
  - **MQTT Collector (`mqttCollector.js`):** Background worker yang otomatis subscribe ke `broker.emqx.io:1883` topik `gapin/gardu/+/telemetry`, mem-parse short-keys dari ESP32 (`vr`, `vs`, `vt`, `ir`, `is`, `it`, `tr`, `ts_t`, `tt`, `p`), dan menyimpannya langsung ke database.
  - **Google Drive Backup OAuth2 (`gdriveSync.js`):** Fitur sinkronisasi & backup periodik telemetri gardu ke Google Drive PLN, dilengkapi endpoint otentikasi OAuth2 dan indikator status pada UI webapp (`HeaderPanel.tsx`).

### [Status: SELESAI] Resolusi Konektivitas 4G: Migrasi Telkomsel Publik 3GB & Penyelesaian Thermal PSU 5V 3A
- **Tanggal & Inisiator:** `[09-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / HARDWARE VERIFIED]**
  - **Aktivasi SIM Telkomsel:** Mengganti SIM Card ke Telkomsel Prabayar 3GB (0823-2099-5143). Registrasi NIK/KK via HP, APN diset ke `"internet"`. Sukses membuka socket data (`AT+NETOPEN`) dan DNS lookup.
  - **Penyelesaian Masalah Panas (Thermal Overload):** Menemukan bahwa powering ESP32 via USB laptop memicu arus 1-2A mengalir melalui dioda USB onboard (suhu ambient sensor melonjak ke $50.45^\circ\text{C}$ dan memicu modem undervoltage reset `*ATREADY: 1`).
  - **Migrasi PSU SMPS 5V 3A:** Mengalihkan asupan daya utama langsung ke terminal PSU 5V 3A dengan penyaring Elco C1 (100uF) & Mylar C2 (100nF). Suhu sensor turun drastis ke $26.39^\circ\text{C}$ (dingin normal) dan sinyal seluler melesat ke level maksimal **CSQ 31/31 (-51 dBm)**.
  - **Verifikasi MQTT Cloud:** Payload telemetri riil ESP32 berhasil terkirim setiap 5 detik ke `broker.emqx.io:1883` dan terverifikasi live di MQTTX Web Client.

### [Status: SELESAI] Audit DRC & Finalisasi Routing PCB KiCad 8.0
- **Tanggal & Inisiator:** `[08-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / FABRICATION READY]**
  - Memperbaiki orientasi Terminal Block `J9` (Modem) agar lubang baut menghadap ke tepi luar board.
  - Menyelesaikan desinkronisasi footprint `Converter` menjadi `J10` (Bus Converter).
  - Memverifikasi footprint Kapasitor C2 (Mylar / Keramik THT pitch 5.08mm).
  - Lolos DRC KiCad 8.0 tanpa error dan rendering 3D board terkonfirmasi presisi.

### [Status: SELESAI] Redesain UI Webapp & Android ke Official Bright PLN Corporate Theme
- **Tanggal & Inisiator:** `[04-09-2026]` - Tim Frontend & Pascol
- **Hasil & Keputusan:** **[SELESAI / MERGED KE DEVELOP]**
  - Merombak total tampilan gelap awal ke **Official Bright PLN Corporate Theme** (Dominan Putih Bersih, Biru PLN `#005999`, Kuning Petir `#FFD100`, dan Merah Indikator `#E52320`).
  - Menyelaraskan komponen UI (Kartu Fasa R-S-T, Matriks Termal Busbar, Grafik Real-Time Recharts).

### [Status: SELESAI] Penanganan Dual-Transport: Meja Uji (Bench Test) vs Gardu Lapangan
- **Tanggal & Inisiator:** `[05-09-2026]` - Tim Teknis GAPIN
- **Hasil & Keputusan:** **[SELESAI]**
  - Meja Uji / Staging: Menggunakan kartu Telkomsel Publik 3GB langsung ke broker MQTT EMQX publik untuk kemudahan demonstrasi tanpa bergantung Wi-Fi bridge.
  - Lapangan / Gardu PLN: Menyiapkan opsi Mini PC sebagai local subscriber di jaringan PLN untuk mematuhi regulasi Zero Open Port.

### [Status: TERINTEGRASI DI WEBAPP] Desain Fitur Network & Connectivity Health Card
- **Tanggal & Inisiator:** `[02-09-2026]` - Tim Frontend & Pascol
- **Hasil & Keputusan:** **[TERINTEGRASI DI WEBAPP]**
  - Menampilkan metrik konektivitas 4G LTE: CSQ (0-31), Estimasi dBm, Status Socket PDP, Indikator MQTT Broker, dan Status Backup Google Drive.

### [Status: SELESAI] Spesifikasi Catu Daya & Power Budget (5V 3A)
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / TERTETAPKAN]**
  - Penggunaan adaptor SMPS 5V 3A (15W) terbukti wajib untuk menopang beban transmisi radio 4G modem A7670C tanpa membebani regulator ESP32.

### [Status: SELESAI] Optimasi Payload JSON & Strategi Transmisi
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Tim
- **Hasil & Keputusan:** **[SELESAI / TERTETAPKAN]**
  - Format Payload: JSON Level 1 (Short Keys) berukuran $\approx 160\text{ Byte}$ per transmisi (`id, ts, vr, vs, vt, ir, is, it, tr, ts_t, tt, amb, p, f, csq, st`).
  - Strategi Transmisi: Interval telemetri 5 detik dengan QoS 1.

### [Status: SELESAI] Multi-Drop I2C Addressing untuk 3x Sensor Suhu IR (MLX90614)
- **Tanggal & Inisiator:** `[28-08-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / HARDWARE TESTED]** Alamat permanen EEPROM: Fasa R (`0x5A`), Fasa S (`0x5B`), Fasa T (`0x5C`).

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good (Hardware, Firmware, Web & Mobile)
- `[09-09-2026]` **Backend & Dual Database Engine Ready (Alfiola):** Layanan backend Node.js (`Code/backend`) siap dengan dual-engine PostgreSQL & SQLite plus MQTT background ingestion.
- `[09-09-2026]` **Google Drive Cloud Sync Integrated (Alfiola):** Webapp dan backend telah terintegrasi dengan Google Drive API OAuth2 untuk pencadangan data otomatis.
- `[09-09-2026]` **Live 4G LTE Ingestion Verified (Pascol):** Modem A7670C berhasil mem-publish payload telemetri real-time via 4G Telkomsel langsung ke `broker.emqx.io:1883` tanpa Wi-Fi bridge (terkonfirmasi via MQTTX Client).
- `[09-09-2026]` **Overheating & Brownout Resolved via PSU 5V 3A (Pascol):** Tegangan stabil, sinyal CSQ mencapai rekor 31/31 (-51 dBm), suhu sensor turun dari 50.45°C ke 26.39°C.
- `[08-09-2026]` **PCB Fabrication Ready (Pascol):** File `DesainPCB.kicad_pcb` lolos DRC 100%, orientasi terminal J9 dan footprint J10/C2 terverifikasi presisi.
- `[05-09-2026]` **Modern Official PLN Theme:** Webapp dan Android App telah mengadopsi tema resmi korporat PLN (Putih, Biru PLN `#005999`, Kuning, Merah) dengan UI bersih dan responsif.
- `[05-09-2026]` **Live Ingestion Hook Ready:** Webapp memiliki modul `useMqttTelemetry.ts` dan `mqttMapper.ts` yang siap menangkap dan memetakan paket JSON ESP32 ke grafik real-time.
- `[04-09-2026]` **Hardware Subsystem Operational:** ESP32 sukses membaca KWH Meter Fort FCN3000 (Modbus return `0x00`), 2x Sensor Suhu IR Busbar (0x5A & 0x5C), dan RTC DS3231.
- `[04-09-2026]` **Cellular Clock Sync:** Jam internal ESP32 berhasil tersinkronisasi otomatis dengan waktu BTS seluler via AT-Command `AT+CCLK`.

### 🟡 The Bad (Keterbatasan & PR yang Perlu Dibenahi)
- `[09-09-2026]` **Deteksi Sensor Fasa S (0x5B):** Sensor Suhu Fasa S belum merespons ACK pada pemindaian I2C di meja kerja (perlu pengecekan kabel jumper breadboard di kolom 30/31 atau kalibrasi ulang).
- `[09-09-2026]` **Dependency Backend Belum Terinstal:** Service `Code/backend/` baru saja di-pull dan memerlukan eksekusi `npm install` sebelum dapat dijalankan.
- `[01-09-2026]` **Simulasi Beban Meja Uji:** Pengujian Modbus di meja kerja saat ini mengandalkan stopkontak 1-fasa (Fasa R terukur $\approx 220\text{V}$, Fasa S dan T bernilai $0.0\text{V}$ hingga alat dipasang di trafo 3-fasa PLN).

### 🔴 The Ugly (Potensi Bottleneck & Resiko Sistem)
- `[01-09-2026]` **Tab Machine Learning Masih Statis:** Tab deteksi anomali (Prophet/XGBoost) pada kedua aplikasi masih berupa visualisasi tiruan/statis dan belum terhubung ke engine AI nyata.
- `[31-08-2026]` **High Voltage Safety:** Pengkabelan port tegangan tinggi (Ua, Ub, Uc, Un) pada KWH meter wajib selalu mengutamakan SOP isolasi dan pengaman sekring (fuse) sebelum ditancapkan ke sumber listrik 220V/380V gardu hidup.

---

# 📋 Issue & Solution Log

| Level | Date Logged | Masalah (Issue) | Solusi yang Diambil / Rencana Solusi | Status | Date Resolved |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 🔴 | `11-08-2026` | Error `0xE2` (Timeout) berturut-turut pada Serial Terminal | Memperbesar waktu jeda `delay()` antar fungsi pembacaan menjadi 300ms, dan 2000ms pada loop utama agar KWH Meter punya napas merespon. | `DONE` | `11-08-2026` |
| 🔴 | `11-08-2026` | Alamat `0x0044` menghasilkan nilai 0.0 Volt meski hardware menyala normal | Meluncurkan *Memory Scanner Mode*. Menemukan data aktual berada di `0x0042` akibat *typo* pabrik pada manual. Mengoreksi *pointer* di seluruh kode utama. | `DONE` | `11-08-2026` |
| 🟢 | `12-08-2026` | Webapp Spaghetti Code: Seluruh logika UI (823 baris) menumpuk di `page.tsx` | Memecah UI menjadi komponen terpisah di `src/components/` (Header, Phase, Thermal, Charts, Node, ML). | `DONE` | `12-08-2026` |
| 🟢 | `26-08-2026` | Garis batas potong PCB luar terdaftar di layer `F.SilkS` bukan `Edge.Cuts` | Mengubah layer kotak luar $114.5 \times 87\text{ mm}$ ke `Edge.Cuts` dengan margin simetris 4.5mm di 4 lubang baut M3. | `DONE` | `26-08-2026` |
| 🟢 | `28-08-2026` | Ketiadaan aplikasi mobile smartphone untuk teknisi gardu lapangan | Mengembangkan aplikasi Android native Kotlin Jetpack Compose (MVVM) di `Code/aplikasi/`. | `DONE` | `28-08-2026` |
| 🔴 | `28-08-2026` | Tabrakan alamat I2C pada 3x Sensor MLX90614 (semua beralamat default `0x5A`) | Membuat skrip pengubah alamat EEPROM SMBus register `0x2E` (PEC CRC-8) menjadi `0x5A` (R), `0x5B` (S), `0x5C` (T). | `DONE` | `28-08-2026` |
| 🟡 | `01-09-2026` | Potensi pemotongan bit CRC UART pada switching pin DE/RE MAX485 | Menambahkan instruksi `Serial2.flush()` sebelum pin `DE/RE` ditarik ke `LOW`. | `DONE` | `31-08-2026` |
| 🟢 | `01-09-2026` | Inefisiensi polling 8x query terpisah pada Modbus | Mengganti menjadi Multi-Register Block Read (6 register tegangan & 6 register arus). | `DONE` | `31-08-2026` |
| 🟡 | `01-09-2026` | Ketiadaan antarmuka USSD pada kartu M2M korporat untuk cek kuota | Menggunakan *Software Byte Counter* berbasis NVS Flash (`Preferences.h`) pada ESP32 serta integrasi API Cisco Jasper. | `DONE` | `01-09-2026` |
| 🟢 | `03-09-2026` | **JSON Schema Mismatch:** Perbedaan nama key antara payload ESP32 (`vr, tr, csq`) dan UI (`voltagePhaseR`) | Membuat fungsi *Payload Deserializer Adapter* di Webapp (`lib/mqttMapper.ts`). | `DONE` | `03-09-2026` |
| 🟢 | `03-09-2026` | **MQTT Ingestion Broker (Software Pipeline):** Penyiapan broker staging untuk pengujian webapp | Menyiapkan broker MQTT EMQX Staging (`wss://broker.emqx.io:8084/mqtt`), hook `useMqttTelemetry.ts`, dan simulator Node.js `simulator.js`. | `DONE` | `03-09-2026` |
| 🟢 | `03-09-2026` | **UI Header Clipping:** Tampilan header webapp agak terpotong pada viewport sedang | Merestrukturisasi `HeaderPanel.tsx` menjadi 2 baris rapi dengan label sinyal 4G LTE & sisa kuota M2M yang tegas. | `DONE` | `03-09-2026` |
| 🟢 | `04-09-2026` | **Redesain UI Bright Corporate Theme:** Tampilan awal gelap kurang selaras dengan standar korporat | Merombak Webapp dan Android App ke Official Bright PLN Corporate Theme (Putih, Biru PLN, Kuning, Merah) & menambahkan Gardu Selector `G01`. | `DONE` | `04-09-2026` |
| 🟡 | `04-09-2026` | **Penyelarasan Topik & ID Payload ESP32:** Topik awal firmware berbeda dengan hook webapp | Menyelaraskan topik MQTT firmware menjadi `gapin/gardu/G01/telemetry` dan ID menjadi `G01` agar terpetakan otomatis ke webapp. | `DONE` | `04-09-2026` |
| 🟡 | `05-09-2026` | **Syntax PING pada Modem SIMCom A7670C:** `AT+PING` menghasilkan `ERROR` pada chipset ASR | Menggunakan syntax resmi `AT+CPING="8.8.8.8",1,4,32,1000` dan mengaktifkan live stream serial response. | `DONE` | `05-09-2026` |
| 🟢 | `05-09-2026` | **Corporate APN Firewall M2M (Hardware Field Block):** Kartu M2M 0814 menolak APN publik `internet` (`+CGEV: NW PDN DEACT 1`) | Migrasi ke kartu Telkomsel Prabayar 3GB (APN `internet`). Modem berhasil buka socket data & publish MQTT real-time langsung ke broker publik. *(Pascol)* | `DONE` | `09-09-2026` |
| 🟢 | `08-09-2026` | **Desinkronisasi Footprint & Orientasi Terminal PCB KiCad:** Terminal J9 terbalik & referensi J10 bergeser | Memperbaiki orientasi terminal J9 menghadap keluar board, merestrukturisasi footprint J10 Bus Converter, dan verifikasi C2. Lolos DRC 100%. *(Pascol)* | `DONE` | `08-09-2026` |
| 🟢 | `09-09-2026` | **Overheating ESP32 & Modem Brownout Reset:** Powering via USB laptop drop saat radio 4G transmit (suhu ambient sensor $50.4^\circ\text{C}$) | Mengalihkan jalur daya utama ke Power Supply SMPS 5V 3A. Suhu turun ke $26.4^\circ\text{C}$ (adem) dan sinyal CSQ naik ke level puncak 31/31 (-51 dBm). *(Pascol)* | `DONE` | `09-09-2026` |
| 🟢 | `09-09-2026` | **Ketiadaan Backend Service & Database Persistence:** Data MQTT hanya mengalir di broker tanpa tersimpan secara permanen | Mengembangkan Backend Service Express (Port 5000), Dual Database Engine (PostgreSQL & SQLite), dan background MQTT Collector di `Code/backend/`. *(Alfiola)* | `DONE` | `09-09-2026` |
| 🟢 | `09-09-2026` | **Ketiadaan Cloud Backup Telemetri Gardu:** Risiko kehilangan data historis jika server offline | Mengintegrasikan modul Google Drive Sync via OAuth2 di backend & UI indicator badge pada `HeaderPanel.tsx`. *(Alfiola)* | `DONE` | `09-09-2026` |
