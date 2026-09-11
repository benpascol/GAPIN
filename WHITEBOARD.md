# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP, Pengujian Meja Uji (Bench Test) & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode Firmware `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Backend Service `Code/backend/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`, Docs `Docs/`.
> **Dokumentasi Masalah Resmi:** [`Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md`](file:///D:/Hooh_Lah/PLN/Gapin/Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md) *(Single Source of Truth 4 Dimensi: Hardware, Firmware, Jaringan, Software)*.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan di meja uji. *(Status: ACHIEVED - Modbus 0x00, Suhu R & T Ready, Fasa S tahap cek kabel/swap test)*
> 2. Desain PCB 2-Layer lulus DRC 100%, orientasi J9, footprint J10/C2, serta reroute trace `/I2C_SCL` dan guidebox horizontal RTC DS3231 (38x22mm) terverifikasi 0-unrouted & 0-clearance violation. *(Status: ACHIEVED - Pascol [10-09-2026])*
> 3. Power Supply 5V 3A terverifikasi sanggup menahan burst 2A transmisi 4G LTE & menyelesaikan masalah overheating ESP32. *(Status: ACHIEVED - Pascol)*
> 4. Kartu SIM fisik terkonfirmasi & aktif: **Telkomsel Prabayar 3GB (APN `internet`)** untuk akses data publik, dengan tetap mempertahankan arsitektur SIM M2M untuk gardu internal. *(Status: ACHIEVED - Pascol)*
> 5. Format Payload JSON Level 1 (Short Keys) dan penyelarasan topik `gapin/gardu/G01/telemetry` disepakati bersama. *(Status: ACHIEVED)*
> 6. Tampilan Webapp & Android App mengadopsi **Official Bright PLN Corporate Theme** serta modul Ingestion MQTT WebSocket terpasang. *(Status: ACHIEVED)*
> 7. End-to-End Live Ingestion 4G: Mengalirkan data sensor riil ESP32 via modem A7670C langsung ke broker EMQX publik & terverifikasi live di MQTTX Client. *(Status: ACHIEVED - Pascol)*
> 8. Backend Data Engine & Ingestion Ready: REST API Server Express (Port 5000), Dual-Database (PostgreSQL & SQLite), background MQTT Collector, dan dependensi terinstal (npm install 325 packages). *(Status: ACHIEVED - Alfiola & Pascol)*
> 9. Full-Stack Local Execution Verified: Backend Express (Port 5000) dan Webapp Next.js (Port 3000) berhasil berjalan simultan, live dashboard terhubung ke EMQX WSS Cloud (`MQTT CLOUD: ONLINE`). *(Status: ACHIEVED - Pascol [11-09-2026])*

### 🚀 Immediate Action Plan (3 Prioritas Kerja Terstruktur):

#### 🔹 Prioritas 1 (Software & Live Ingestion) - [SELESAI 100%]:
1. ✅ **Jalankan Backend Ingestion Service:** Service Express aktif di port 5000, database SQLite `gapin_telemetry.db` terhubung, worker `mqttCollector.js` online subscribe topik `gapin/gardu/+/telemetry`.
2. ✅ **Buka WebApp Dashboard:** Next.js dev server aktif di port 3000, UI dashboard resmi PLN menyala indah di `http://localhost:3000`, live WebSocket MQTT terverifikasi online.
3. ✅ **Root Landing API Directory:** Endpoint `http://localhost:5000` menampilkan direktori API GAPIN yang informatif.

#### 🔹 Prioritas 2 (Hardware & Meja Uji) - [IN PROGRESS]:
1. **Inspeksi Sensor Fasa S (`0x5B`):** Lakukan *Swap Test* (tukar posisi colokan dengan Sensor T `0x5C`) untuk memastikan apakah kendala ada di kabel jumper breadboard kolom 30/31 atau alamat EEPROM sensor yang masih `0x5A`.
2. **Uji Beban Nyata KWH Meter Fort FCN3000:** Sambungkan terminal baut $U_a$ (Fasa R) dan $U_n$ (Netral) ke stopkontak AC 220V PLN (dengan pengaman sekring), serta pastikan kabel Modbus A dan B terhubung ke modul converter MAX485 agar pembacaan tegangan tidak lagi $0.00\text{V}$.

#### 🔹 Prioritas 3 (Produksi Fisik & Deployment) - [MENANTI]:
1. **Fabrikasi Fisik PCB:** Export file Gerber `.zip` dari KiCad 8.0/10.0 dan submit ke vendor cetak PCB (JLCPCB / pabrik lokal), siapkan komponen THT untuk penyolderan.
2. **Setup Edge Server Mini PC Geekom di Kantor PLN:** Konfigurasi BIOS Auto Power-On (`State After G3` $\to$ `Power On`), pasang Tailscale VPN untuk Remote Desktop (`mstsc`) via prinsip Zero Open Port, dan jalankan service PostgreSQL/Backend di Mini PC.

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip evolusi pemikiran tim.*

### [Status: SELESAI] Full-Stack Local Execution & Web Dashboard Live Launch
- **Tanggal & Inisiator:** `[11-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / FULL-STACK VERIFIED]**
  - **Peluncuran Backend (Port 5000):** Menjalankan `server.js`, menghubungkan SQLite database `gapin_telemetry.db`, mengaktifkan background worker `mqttCollector.js`, dan menambahkan halaman landing page informatif pada rute `/`.
  - **Resolusi Dependensi WebApp:** Memperbaiki build error `Can't resolve 'mqtt'` dengan mengeksekusi `npm install` di `Code/webapp/` (40 packages ditambahkan) dan memvalidasi kompilasi via `npm run build` (Next.js 16 + Turbopack lulus 100% tanpa error TypeScript).
  - **Peluncuran WebApp Dashboard (Port 3000):** Dashboard resmi PLN berhasil berjalan di `http://localhost:3000` dengan badge `MQTT CLOUD: ONLINE 🌐` aktif terhubung ke `wss://broker.emqx.io:8084/mqtt`.
  - **Optimasi Hook MQTT:** Mengoptimalkan `useMqttTelemetry.ts` (`connectTimeout: 15000`, `reconnectPeriod: 5000`, `client.end(true)`) untuk meniadakan peringatan `connack timeout` akibat React 19 StrictMode remounting.

### [Status: SELESAI] Rerouting PCB KiCad: Perbaikan Unrouted Net I2C SCL & Format Horizontal RTC DS3231
- **Tanggal & Inisiator:** `[10-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 100% DRC PASS]**
  - **Penyelesaian Unrouted Net `/I2C_SCL`:** Menyambungkan kembali trace I2C SCL yang terputus antara Sensor IR (J1, J7, J8) dan header RTC DS3231 (J4) melalui layer `F.Cu` dan `B.Cu` dengan via stitching tanpa merusak integritas Ground Plane.
  - **Format Horizontal RTC DS3231:** Menyesuaikan ukuran guidebox silkscreen `F.SilkS` menjadi horizontal ($38.0\text{ mm} \times 22.0\text{ mm}$) pada koordinat ($X: 165 \to 203\text{ mm}$, $Y: 108.5 \to 130.5\text{ mm}$) sesuai bentuk fisik modul DS3231.
  - **Hasil DRC KiCad:** 0 Unconnected Items, 0 Clearance Violations, 0 Short Circuits, 0 Parity Errors. Commit `d930e57` & `3a1a0d1` telah di-push ke branch `develop`.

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
- **Hasil & Keputusan:** **[SELESAI / HARDWARE VERIFIED]**
  - Mengubah alamat internal sensor IR via register SMBus: Fasa R (`0x5A`), Fasa S (`0x5B`), Fasa T (`0x5C`).

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good (Hardware, Firmware, Web & Mobile)
- `[11-09-2026]` **Full-Stack Software Pipeline Live & Verified (Pascol):** Backend server (Port 5000) dan WebApp Dashboard (Port 3000) berjalan mulus secara simultan. Database SQLite mencatat telemetri dan UI webapp aktif menampilkan status `MQTT CLOUD: ONLINE 🌐`.
- `[11-09-2026]` **Webapp Dependencies & Build Clean:** `npm install` di `Code/webapp` tuntas (40 paket), kompilasi `npm run build` lulus 100% (Next.js 16 + Turbopack, 0 TypeScript error).
- `[10-09-2026]` **PCB 100% Routed & DRC Clean (Pascol):** File `DesainPCB.kicad_pcb` lolos DRC 100% (0 unrouted items, 0 clearance errors) dengan format horizontal modul RTC DS3231 ($38.0 \times 22.0\text{ mm}$) dan GND plane terjaga utuh.
- `[10-09-2026]` **Backend Dependencies Installed:** `npm install` di `Code/backend` selesai sukses (325 packages terinstal, siap `node server.js`).
- `[09-09-2026]` **Backend & Dual Database Engine Ready (Alfiola):** Layanan backend Node.js (`Code/backend`) siap dengan dual-engine PostgreSQL & SQLite plus MQTT background ingestion.
- `[09-09-2026]` **Google Drive Cloud Sync Integrated (Alfiola):** Webapp dan backend telah terintegrasi dengan Google Drive API OAuth2 untuk pencadangan data otomatis.
- `[09-09-2026]` **Live 4G LTE Ingestion Verified (Pascol):** Modem A7670C berhasil mem-publish payload telemetri real-time via 4G Telkomsel langsung ke `broker.emqx.io:1883` tanpa Wi-Fi bridge (terkonfirmasi via MQTTX Client).
- `[09-09-2026]` **Overheating & Brownout Resolved via PSU 5V 3A (Pascol):** Tegangan stabil, sinyal CSQ mencapai rekor 31/31 (-51 dBm), suhu sensor turun dari 50.45°C ke 26.39°C.
- `[05-09-2026]` **Modern Official PLN Theme:** Webapp dan Android App telah mengadopsi tema resmi korporat PLN (Putih, Biru PLN `#005999`, Kuning, Merah) dengan UI bersih dan responsif.
- `[05-09-2026]` **Live Ingestion Hook Ready:** Webapp memiliki modul `useMqttTelemetry.ts` dan `mqttMapper.ts` yang siap menangkap dan memetakan paket JSON ESP32 ke grafik real-time.
- `[04-09-2026]` **Hardware Subsystem Operational:** ESP32 sukses membaca KWH Meter Fort FCN3000 (Modbus return `0x00`), 2x Sensor Suhu IR Busbar (0x5A & 0x5C), dan RTC DS3231.
- `[04-09-2026]` **Cellular Clock Sync:** Jam internal ESP32 berhasil tersinkronisasi otomatis dengan waktu BTS seluler via AT-Command `AT+CCLK`.

### 🟡 The Bad (Keterbatasan & PR yang Perlu Dibenahi)
- `[11-09-2026]` **Deteksi Sensor Fasa S (0x5B):** Sensor Suhu Fasa S belum merespons ACK pada pemindaian I2C di meja kerja (perlu eksekusi *Swap Test* dengan lubang Sensor T atau pengecekan ulang alamat EEPROM sensor apakah masih default `0x5A`).
- `[11-09-2026]` **Simulasi Beban Meja Uji KWH Meter:** Pengujian Modbus di meja kerja saat ini membaca `0.00V` dan `0.00A` karena terminal baut $U_a/U_n$ KWH meter belum diberi tegangan AC 220V dari stopkontak PLN.
- `[10-09-2026]` **Cetak Fisik PCB Belum Berjalan:** File KiCad sudah siap dan lolos DRC, namun belum di-export ke Gerber `.zip` dan belum dikirim ke vendor cetak / pabrik.
- `[10-09-2026]` **Kredensial Google Drive OAuth2 Belum Dikonfigurasi:** File `.env` di backend belum memiliki `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`, sehingga tombol "Hubungkan GDrive PLN" pada UI masih berstatus belum terotentikasi.

### 🔴 The Ugly (Potensi Bottleneck & Resiko Sistem)
- `[01-09-2026]` **Tab Machine Learning Masih Statis:** Tab deteksi anomali (Prophet/XGBoost) pada kedua aplikasi masih berupa visualisasi tiruan/statis dan belum terhubung ke engine AI nyata.
- `[31-08-2026]` **High Voltage Safety:** Pengkabelan port tegangan tinggi ($U_a, U_b, U_c, U_n$) pada KWH meter wajib selalu mengutamakan SOP isolasi dan pengaman sekring (*fuse*) sebelum ditancapkan ke sumber listrik 220V/380V gardu hidup.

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
| 🟢 | `10-09-2026` | **1 Unrouted Net I2C SCL pada PCB KiCad:** Jalur `/I2C_SCL` terputus antara J1, J7, J8, dan J4 pasca revisi pergeseran posisi | Menghubungkan ulang trace via F.Cu & B.Cu dengan via stitching; DRC KiCad mencatat 0 unrouted item & 0 error. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Orientasi & Dimensi Silkscreen RTC DS3231:** Guidebox awal vertikal tidak sesuai kebutuhan modul fisik yang dipasang rebah/horizontal | Mengubah kotak guidebox `F.SilkS` menjadi ukuran presisi $38.0 \times 22.0\text{ mm}$ ($X: 165 \to 203$, $Y: 108.5 \to 130.5$). *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Instalasi Dependensi Backend Service:** Folder `Code/backend/` belum memiliki `node_modules` | Menjalankan `npm install` di folder `Code/backend/` (325 packages berhasil terpasang). *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Module not found 'mqtt' pada WebApp:** Dependensi `mqtt` belum terpasang di `Code/webapp/node_modules` | Menjalankan `npm install` di `Code/webapp/` (40 paket) dan verifikasi sukses via `npm run build`. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Ketiadaan Landing Page Root pada Backend Port 5000:** Browser menampilkan `Cannot GET /` saat membuka `localhost:5000` | Menambahkan endpoint `app.get('/')` dengan UI kartu status server dan direktori endpoint REST API. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Warning connack timeout pada useMqttTelemetry.ts:** StrictMode React 19 me-mount dua kali saat boot | Menaikkan timeout koneksi ke 15 detik dan force-close `client.end(true)` saat unmount. *(Pascol)* | `DONE` | `10-09-2026` |
