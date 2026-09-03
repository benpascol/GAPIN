# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`, Docs `Docs/`.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan. *(Status: ACHIEVED)*
> 2. Desain PCB 2-Layer lulus DRC 100% dan siap difabrikasi. *(Status: ACHIEVED)*
> 3. Power Supply 5V 3A terverifikasi sanggup menahan burst 2A transmisi 4G LTE. *(Status: ACHIEVED)*
> 4. Kartu SIM fisik terkonfirmasi: **Indosat Cisco Jasper M2M (Prefix 0814, Active s/d 2037)**. *(Status: ACHIEVED)*
> 5. Format Payload JSON Level 1 (Short Keys) dan strategi Always-On MQTT disepakati. *(Status: ACHIEVED)*
> 6. Data terkirim stabil via 4G LTE Indosat M2M ke MQTT Broker & tampil di Webapp / Android App secara real-time. *(Status: IN PROGRESS)*

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip sejarah pemikiran tim.*

### [Status: TERINTEGRASI DI WEBAPP] Desain Fitur Network & Connectivity Health Card
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol, Agent, & Noval Rangga Prasetyo
- **Ide:** Menambahkan kartu status koneksi pada Webapp dan Android App untuk memantau kesehatan jaringan modem 4G dan kuota kartu SIM M2M di gardu.
- **Hasil & Keputusan:** **[TERINTEGRASI DI WEBAPP]**
  - **Implementasi UI Webapp (Noval):** Komponen visual sisa kuota SIM M2M Indosat, sinyal 4G LTE, dan status Cisco Jasper API telah ditambahkan di `HeaderPanel.tsx` dan `NodeTab.tsx` (`Code/webapp/`).
  - **Indikator Sinyal:** Parameter `csq` (0–31 / dBm) via AT-Command `AT+CSQ`.
  - **Data Usage Counter:** Penghitung pemakaian kuota mandiri di ESP32 (`kb`) disimpan ke memori Flash NVS (`Preferences.h`) agar tidak reset saat mati listrik.
  - **Jasper API Integration:** Kompatibel untuk penarikan data kuota otomatis via REST API Cisco Jasper di backend.

### [Status: SELESAI] Konfirmasi Kartu SIM Fisik: Indosat Cisco Jasper M2M
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Identitas Fisik:**
  - **Tipe:** Indosat Ooredoo Business — Cisco Jasper M2M Combo (MSISDN: `0814-xxxx-xxxx`, ICCID: `89620100001825576743`).
  - **Masa Aktif:** Berlaku s/d **31-Desember-2037** (Standar AMR PLN jangka panjang).
  - **Form Factor:** Nano-SIM terpasang ke slot modul SIMCom A7670C.
- **Hasil & Keputusan:** **[SELESAI / TERVERIFIKASI]**
  - Menggunakan APN M2M (`m2m.indosat.com` / APN Korporat PLN).
  - Terintegrasi dengan ekosistem Cisco Jasper Control Center untuk pemantauan sesi IoT industri.

### [Status: SELESAI] Spesifikasi Catu Daya & Power Budget (5V 3A)
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / TERVERIFIKASI]**
  - Dipilih Power Supply **5V 3A (15 Watt)**.
  - Arus puncak maksimum saat burst 4G: $\approx 2.35\text{ A}$. Kapasitas 3A memberikan *headroom margin* aman $> 25\%$.

### [Status: SELESAI] Optimasi Payload JSON & Strategi Transmisi
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / TERTETAPKAN]**
  - **Format Payload:** **JSON Level 1 (Short Keys)** berukuran $\approx 140\text{ Byte}$ per transmisi lengkap (3-Fasa $V/I$, 3x Suhu Busbar, $P$, $Hz$, $CSQ$, $KB$, $Status$).
  - **Strategi Koneksi:** **Always-On MQTT (Keep-Alive 60s)** dengan **Instant Emergency Alert** jika suhu busbar $> 70^\circ\text{C}$.
  - **Estimasi Kuota:** $\approx 2 - 3\text{ MB / bulan}$ (sangat aman di paket M2M 25–50 MB).

### [Status: SELESAI] Desain PCB 2-Layer Custom (KiCad 8.0)
- **Tanggal & Inisiator:** `[26-08-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 100% LULUS AUDIT]** Ukuran $114.50\text{ mm} \times 87.00\text{ mm}$, Jalur daya $+5\text{V}$ ($1.20\text{ mm}$), Ground Plane `B.Cu`, 4x Lubang Baut M3 simetris.

### [Status: SELESAI] Multi-Drop I2C Addressing untuk 3x Sensor Suhu IR (MLX90614)
- **Tanggal & Inisiator:** `[28-08-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / HARDWARE TESTED]** Alamat permanen EEPROM: Fasa R (`0x5A`), Fasa S (`0x5B`), Fasa T (`0x5C`).

### [Status: TERINTEGRASI] Pengembangan Aplikasi Android & Web App GAPIN
- **Tanggal & Inisiator:** `[28-08-2026]` - Benedicta Alfiola & Pascol
- **Hasil & Keputusan:** **[TERINTEGRASI]** Android Kotlin Compose di `Code/aplikasi/` & Webapp Next.js di `Code/webapp/`.

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good (Hardware, Firmware, Web & Mobile)
- `[01-09-2026]` **Verified Enterprise SIM:** Kartu Indosat Cisco Jasper M2M resmi (aktif s/d 2037) telah tersedia dan siap dipasang ke slot Nano-SIM modem A7670C.
- `[01-09-2026]` **Resilient Quota Tracking:** Estimasi data termonitor via Software Byte Counter NVS ESP32 dan kompatibel dengan Cisco Jasper Control Center API.
- `[01-09-2026]` **Power & PCB Ready:** Catu daya 5V 3A SMPS dan PCB 2-layer siap menopang lonjakan arus transmisi 4G LTE.
- `[01-09-2026]` **Modern UI/UX Standards:** Webapp dan Android App memiliki tema *dark mode* modern standar PLN (Merah=R, Kuning=S, Biru=T) dan arsitektur kode yang bersih (Komponen modular Next.js & Android MVVM Compose).
- `[01-09-2026]` **Interactive Simulation Fallback:** Kedua aplikasi memiliki mesin simulasi data (*live generator*) sehingga demo antarmuka tetap berjalan dinamis meskipun gardu offline.

### 🟡 The Bad (Keterbatasan & PR yang Perlu Dibenahi)
- `[01-09-2026]` **Mock Data Dependency:** Data grafik di Webapp dan Android saat ini masih 100% dihasilkan oleh fungsi simulasi timer lokal (`generateTimeSeriesData()` / `startSimulationEngine()`), belum terhubung ke data sensor nyata.
- `[01-09-2026]` **JSON Schema Mismatch:** State pada antarmuka Web dan Android masih menggunakan nama variabel panjang (`voltagePhaseR`, `tempCableR`), sedangkan payload irit kuota ESP32 menggunakan format Short Keys (`vr`, `tr`, `csq`, `kb`). Butuh modul *JSON Mapper/Adapter*.
- `[01-09-2026]` **Simulasi Beban Meja:** Pengujian Modbus di meja kerja saat ini masih mengandalkan stopkontak 1-fasa (Fasa R saja yang terukur $\approx 220\text{V}$, Fasa S dan T bernilai $0.0\text{V}$ hingga alat dipasang di trafo 3-fasa PLN).

### 🔴 The Ugly (Potensi Bottleneck & Resiko Sistem)
- `[01-09-2026]` **Ketiadaan Target MQTT Broker (Ingestion Layer):** Belum ada instance MQTT Broker cloud/server yang ditunjuk aktif untuk menjembatani aliran data dari modem 4G ESP32 ke Webapp dan Android App.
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
| 🟢 | `03-09-2026` | **MQTT Ingestion Broker:** Belum ada target server broker MQTT aktif untuk trial | Menyiapkan instance broker MQTT EMQX Staging (`wss://broker.emqx.io:8084/mqtt`) dan skrip simulator `simulator.js`. | `DONE` | `03-09-2026` |
| 🟢 | `03-09-2026` | **UI Header Clipping:** Tampilan header webapp agak terpotong pada viewport sedang | Merestrukturisasi `HeaderPanel.tsx` menjadi 2 baris rapi dengan label sinyal 4G LTE & sisa kuota M2M yang tegas. | `DONE` | `03-09-2026` |

