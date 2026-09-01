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
> 6. Data terkirim stabil via 4G LTE Indosat M2M ke MQTT Broker & tampil di Webapp / Android App. *(Status: IN PROGRESS)*

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip sejarah pemikiran tim.*

### [Status: SELESAI] Konfirmasi Kartu SIM Fisik: Indosat Cisco Jasper M2M
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Identitas Fisik:**
  - **Tipe:** Indosat Ooredoo Business — Cisco Jasper M2M Combo (MSISDN: `0814-xxxx-xxxx`, ICCID: `89620100001825576743`).
  - **Masa Aktif:** Berlaku s/d **31-Desember-2037** (Standar AMR PLN jangka panjang).
  - **Form Factor:** Nano-SIM terpasang ke slot modul SIMCom A7670C.
- **Hasil & Keputusan:** **[SELESAI / TERVERIFIKASI]**
  - Menggunakan APN M2M (`m2m.indosat.com` / APN Korporat PLN).
  - Terintegrasi dengan ekosistem Cisco Jasper Control Center untuk pemantauan sesi IoT industri.

### [Status: TERINTEGRASI DI WEBAPP] Desain Fitur Network & Connectivity Health Card
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol, Agent, & Noval Rangga Prasetyo
- **Ide:** Menambahkan kartu status koneksi pada Webapp dan Android App untuk memantau kesehatan jaringan modem 4G dan kuota kartu SIM M2M di gardu.
- **Hasil & Keputusan:** **[TERINTEGRASI DI WEBAPP]**
  - **Implementasi UI Webapp (Noval):** Komponen visual sisa kuota SIM M2M Indosat, sinyal 4G LTE, dan status Cisco Jasper API telah ditambahkan di `HeaderPanel.tsx` dan `NodeTab.tsx` (`Code/webapp/`).
  - **Indikator Sinyal:** Parameter `csq` (0–31 / dBm) via AT-Command `AT+CSQ`.
  - **Data Usage Counter:** Penghitung pemakaian kuota mandiri di ESP32 (`kb`) disimpan ke memori Flash NVS (`Preferences.h`) agar tidak reset saat mati listrik.
  - **Jasper API Integration:** Kompatibel untuk penarikan data kuota otomatis via REST API Cisco Jasper di backend.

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

### 🟢 The Good
- `[01-09-2026]` **Verified Enterprise SIM:** Kartu Indosat Cisco Jasper M2M resmi (aktif s/d 2037) telah tersedia dan siap dipasang ke slot Nano-SIM modem A7670C.
- `[01-09-2026]` **Resilient Quota Tracking:** Estimasi data termonitor via Software Byte Counter NVS ESP32 dan kompatibel dengan Cisco Jasper Control Center API.
- `[01-09-2026]` **Power & PCB Ready:** Catu daya 5V 3A SMPS dan PCB 2-layer siap menopang lonjakan arus transmisi 4G LTE.

### 🟡 The Bad
- `[01-09-2026]` **Simulasi Beban Meja:** Pengujian Modbus di meja kerja saat ini masih mengandalkan stopkontak 1-fasa (Fasa R saja yang terukur $\approx 220\text{V}$, Fasa S dan T bernilai $0.0\text{V}$ hingga alat dipasang di trafo 3-fasa PLN).

### 🔴 The Ugly
- `[31-08-2026]` Pengkabelan port tegangan tinggi (Ua, Ub, Uc, Un) pada KWH meter wajib selalu mengutamakan SOP isolasi dan pengaman sekring (fuse) sebelum ditancapkan ke sumber listrik 220V/380V gardu hidup.

---

# 📋 Issue & Solution Log

| Level | Date Logged | Masalah (Issue) | Solusi yang Diambil / Rencana Solusi | Status | Date Resolved |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 🔴 | `11-08-2026` | Error `0xE2` (Timeout) berturut-turut pada Serial Terminal | Memperbesar waktu jeda `delay()` antar fungsi pembacaan menjadi 300ms, dan 2000ms pada loop utama agar KWH Meter punya napas merespon. | `DONE` | `11-08-2026` |
| 🔴 | `11-08-2026` | Alamat `0x0044` menghasilkan nilai 0.0 Volt meski hardware menyala normal | Meluncurkan *Memory Scanner Mode*. Menemukan data aktual berada di `0x0042` akibat *typo* pabrik pada manual. Mengoreksi *pointer* di seluruh kode utama. | `DONE` | `11-08-2026` |
| 🟡 | `26-08-2026` | Garis batas potong PCB luar terdaftar di layer `F.SilkS` bukan `Edge.Cuts` | Mengubah layer kotak luar $114.5 \times 87\text{ mm}$ ke `Edge.Cuts` dengan margin simetris 4.5mm di 4 lubang baut M3. | `DONE` | `26-08-2026` |
| 🔴 | `28-08-2026` | Tabrakan alamat I2C pada 3x Sensor MLX90614 (semua beralamat default `0x5A`) | Membuat skrip pengubah alamat EEPROM SMBus register `0x2E` (PEC CRC-8) menjadi `0x5A` (R), `0x5B` (S), `0x5C` (T). | `DONE` | `28-08-2026` |
| 🟡 | `01-09-2026` | Ketiadaan antarmuka USSD pada kartu M2M korporat untuk cek kuota | Menggunakan *Software Byte Counter* berbasis NVS Flash (`Preferences.h`) pada ESP32 serta integrasi API Cisco Jasper. | `DONE` | `01-09-2026` |
