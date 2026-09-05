# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP, Pengujian Meja Uji (Bench Test) & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode Firmware `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`, Docs `Docs/`.
> **Dokumentasi Masalah Resmi:** [`Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md`](file:///D:/Hooh_Lah/PLN/Gapin/Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md) *(Single Source of Truth 4 Dimensi: Hardware, Firmware, Jaringan, Software)*.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan di meja uji. *(Status: ACHIEVED - Modbus 0x00, Suhu R & T Ready)*
> 2. Desain PCB 2-Layer lulus DRC 100% dan siap difabrikasi. *(Status: ACHIEVED)*
> 3. Power Supply 5V 3A terverifikasi sanggup menahan burst 2A transmisi 4G LTE. *(Status: ACHIEVED)*
> 4. Kartu SIM fisik terkonfirmasi: **Indosat Cisco Jasper M2M (Prefix 0814, Active s/d 2037)**. *(Status: ACHIEVED)*
> 5. Format Payload JSON Level 1 (Short Keys) dan penyelarasan topik `gapin/gardu/G01/telemetry` disepakati bersama. *(Status: ACHIEVED)*
> 6. Tampilan Webapp & Android App mengadopsi **Official Bright PLN Corporate Theme** serta modul Ingestion MQTT WebSocket terpasang. *(Status: ACHIEVED)*
> 7. End-to-End Live Ingestion: Mengalirkan data sensor riil ESP32 ke Webapp/Android via Dual-Transport (Wi-Fi Bridge untuk Meja Uji ke broker EMQX publik & 4G LTE Direct untuk Server Internal PLN). *(Status: IN PROGRESS)*

### 🚀 Immediate Action Plan (Langkah Segera):
1. **Hardware:** Periksa fisik kabel jumper Sensor Suhu Fasa S (`0x5B`) di kolom 30/31 breadboard agar ketiga sensor R, S, T terdeteksi lengkap.
2. **Firmware:** Tambahkan modul Wi-Fi Hotspot Bridge di `main.cpp` agar ESP32 bisa mem-publish data riil KWH Meter & Suhu ke `broker.emqx.io:1883` topik `gapin/gardu/G01/telemetry`.
3. **Live Testing:** Buka Webapp Next.js di browser (`localhost:3000`) dan verifikasi bahwa banner status beralih ke `LIVE MQTT CONNECTED` serta grafik merespons beban nyata.

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip sejarah pemikiran tim.*

### [Status: SELESAI] Redesain UI Webapp & Android ke Official Bright PLN Corporate Theme
- **Tanggal & Inisiator:** `[04-09-2026]` - Tim Frontend (Benedicta/Noval) & Pascol
- **Hasil & Keputusan:** **[SELESAI / MERGED]**
  - Webapp dan Android App resmi beralih dari *Dark Mode* ke **Official Bright PLN Corporate Theme** (Latar putih bersih, Biru Korporat PLN `#005999`, Kuning fasa, dan Merah).
  - Ditambahkan **Gardu Selector Dropdown (`G01`)**, detail ULP, dan indikator status kartu SIM M2M.
  - Webapp mengintegrasikan hook WebSocket MQTT `useMqttTelemetry.ts` pada broker `wss://broker.emqx.io:8084/mqtt` dengan topik `gapin/gardu/+/telemetry`.

### [Status: IN PROGRESS / KESEPAKATAN TIM] Penanganan Dual-Transport: Meja Uji (Bench Test) vs Gardu Lapangan
- **Tanggal & Inisiator:** `[05-09-2026]` - Pascol & Agent
- **Konteks Masalah:** Hasil uji diagnostik modem A7670C membuktikan kartu Indosat M2M Cisco Jasper (`0814`) berada di subnet privat intranet (`10.174.124.61`). Akses keluar ke internet publik diblokir firewall operator (`+CGEV: NW PDN DEACT 1` & DNS timeout `+CDNSGIP: 0,10`), sehingga kartu M2M tidak dapat menjangkau broker publik `broker.emqx.io:1883`.
- **Keputusan Solusi Bersama:**
  - **Jalur 1 (Pengujian Meja Uji / Sidang Demo):** Mengaktifkan modul Wi-Fi onboard ESP32 sebagai *Hotspot Bridge* ke broker publik EMQX agar data riil KWH Meter & Suhu busbar langsung tampil hidup di Webapp dan Android App.
  - **Jalur 2 (Pemasangan Lapangan di Gardu Distribusi):** Modem 4G A7670C diarahkan langsung ke alamat IP Server/Broker Internal PLN (Subnet `10.x.x.x` / `172.x.x.x`) sesuai arsitektur AMR/SCADA PLN.

### [Status: TERINTEGRASI DI WEBAPP] Desain Fitur Network & Connectivity Health Card
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol, Agent, & Noval Rangga Prasetyo
- **Ide:** Menambahkan kartu status koneksi pada Webapp dan Android App untuk memantau kesehatan jaringan modem 4G dan kuota kartu SIM M2M di gardu.
- **Hasil & Keputusan:** **[TERINTEGRASI DI WEBAPP]**
  - **Implementasi UI Webapp:** Komponen visual sisa kuota SIM M2M Indosat, sinyal 4G LTE, dan status Cisco Jasper API telah ditambahkan di `HeaderPanel.tsx` dan `NodeTab.tsx`.
  - **Indikator Sinyal:** Parameter `csq` (0–31 / dBm) via AT-Command `AT+CSQ`.
  - **Data Usage Counter:** Penghitung pemakaian kuota mandiri di ESP32 (`kb`) disimpan ke memori Flash NVS (`Preferences.h`) agar tidak reset saat mati listrik.

### [Status: SELESAI] Konfirmasi Kartu SIM Fisik: Indosat Cisco Jasper M2M
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Identitas Fisik:**
  - **Tipe:** Indosat Ooredoo Business — Cisco Jasper M2M Combo (MSISDN: `0814-xxxx-xxxx`, ICCID: `89620100001825576743`).
  - **Masa Aktif:** Berlaku s/d **31-Desember-2037** (Standar AMR PLN jangka panjang).
  - **Form Factor:** Nano-SIM terpasang ke slot modul SIMCom A7670C.
- **Hasil & Keputusan:** **[SELESAI / TERVERIFIKASI]**
  - Menggunakan APN M2M (`m2m.indosat.com` / `indosatgprs` IP `10.174.124.61`).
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

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good (Hardware, Firmware, Web & Mobile)
- `[05-09-2026]` **Modern Official PLN Theme:** Webapp dan Android App telah mengadopsi tema resmi korporat PLN (Putih, Biru PLN `#005999`, Kuning, Merah) dengan UI bersih dan responsif.
- `[05-09-2026]` **Live Ingestion Hook Ready:** Webapp memiliki modul `useMqttTelemetry.ts` dan `mqttMapper.ts` yang siap menangkap dan memetakan paket JSON ESP32 ke grafik real-time.
- `[05-09-2026]` **Simulator Available:** `simulator.js` (Node.js) siap digunakan untuk uji beban visualisasi UI tanpa menyalakan modul fisik.
- `[04-09-2026]` **Hardware Subsystem Operational:** ESP32 sukses membaca KWH Meter Fort FCN3000 (Modbus return `0x00`), 2x Sensor Suhu IR Busbar (0x5A & 0x5C), dan RTC DS3231.
- `[04-09-2026]` **Cellular Clock Sync:** Jam internal ESP32 berhasil tersinkronisasi otomatis dengan waktu BTS seluler via AT-Command `AT+CCLK`.
- `[01-09-2026]` **Verified Enterprise SIM:** Kartu Indosat Cisco Jasper M2M resmi (aktif s/d 2037) terpasang di slot Nano-SIM modem A7670C.
- `[01-09-2026]` **Power & PCB Ready:** Catu daya 5V 3A SMPS dan PCB 2-layer siap difabrikasi.

### 🟡 The Bad (Keterbatasan & PR yang Perlu Dibenahi)
- `[05-09-2026]` **Bridging Real Hardware to Webapp:** Simulator laptop (`simulator.js`) sudah berhasil mengirim data ke webapp, namun perangkat keras ESP32 fisik masih dalam proses penyambungan data riil ke webapp akibat restriksi APN M2M.
- `[04-09-2026]` **Deteksi Sensor Fasa S (0x5B):** Sensor Suhu Fasa S belum merespons ACK pada pemindaian I2C di meja kerja (perlu pengecekan kabel jumper breadboard di kolom 30/31 atau kalibrasi alamat).
- `[01-09-2026]` **Simulasi Beban Meja Uji:** Pengujian Modbus di meja kerja saat ini mengandalkan stopkontak 1-fasa (Fasa R terukur $\approx 220\text{V}$, Fasa S dan T bernilai $0.0\text{V}$ hingga alat dipasang di trafo 3-fasa PLN).

### 🔴 The Ugly (Potensi Bottleneck & Resiko Sistem)
- `[05-09-2026]` **Corporate Telco Firewall pada Kartu Indosat M2M (0814):** Kartu M2M Cisco Jasper PLN berada di Private Subnet `10.174.124.61`. Operator Indosat memblokir akses ke Internet Publik (`+CGEV: NW PDN DEACT 1` & DNS timeout). Modem 4G tidak bisa mengakses broker publik `broker.emqx.io:1883`. Diperlukan Opsi Dual-Transport (Wi-Fi Bridge untuk Meja Uji & Direct 4G untuk Server Internal PLN).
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
| 🔴 | `05-09-2026` | **Corporate APN Firewall M2M (Hardware Field Block):** Kartu M2M 0814 menolak APN publik `internet` (`+CGEV: NW PDN DEACT 1`) & memblokir akses ke `broker.emqx.io:1883` | Menyiapkan solusi Dual-Transport: (1) Mengaktifkan Wi-Fi Hotspot Bridge pada ESP32 untuk pengujian meja uji/demo webapp publik, dan (2) Koneksi 4G direct ke IP Private Broker internal PLN di gardu. | `IN PROGRESS` | - |
