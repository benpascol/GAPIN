# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`, Docs `Docs/`.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan. *(Status: ACHIEVED)*
> 2. Desain PCB 2-Layer lulus DRC 100% dan siap difabrikasi. *(Status: ACHIEVED)*
> 3. Power Supply 5V 3A terverifikasi sanggup menahan burst 2A transmisi 4G LTE. *(Status: ACHIEVED)*
> 4. Format Payload JSON Level 1 (Short Keys) dan strategi Always-On MQTT disepakati. *(Status: ACHIEVED)*
> 5. Data terkirim stabil via 4G LTE Indosat M2M ke MQTT Broker & tampil di Webapp / Android App. *(Status: IN PROGRESS)*

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip sejarah pemikiran tim.*

### [Status: SELESAI] Spesifikasi Catu Daya & Power Budget (5V 3A)
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Ide:** Menentukan catu daya yang aman untuk mencegah *brownout* saat modem 4G LTE A7670C memancarkan sinyal radio ke BTS (lonjakan arus hingga 2A).
- **Hasil & Keputusan:** **[SELESAI / TERVERIFIKASI]**
  - Dipilih Power Supply **5V 3A (15 Watt)**.
  - Total konsumsi kontinu: $\approx 200\text{--}350\text{ mA}$.
  - Arus puncak maksimum saat burst 4G: $\approx 2.35\text{ A}$. Kapasitas 3A memberikan *headroom margin* aman $> 25\%$.

### [Status: SELESAI] Pemilihan Kartu SIM Seluler & Optimasi Payload JSON
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Ide:** Memilih provider seluler yang kompatibel dengan standar PLN AMR serta merancang struktur payload JSON yang hemat kuota dan efisien untuk pengiriman data berkala.
- **Hasil & Keputusan:** **[SELESAI / TERTETAPKAN]**
  - **Provider:** **Indosat M2M** (Standar PLN AMR, mendukung Private APN korporat).
  - **Format Payload:** **JSON Level 1 (Short Keys)** berukuran $\approx 140\text{ Byte}$ per transmisi lengkap (3-Fasa $V/I$, 3x Suhu Busbar, $P$, $Hz$, $Status$).
  - **Strategi Koneksi:** **Always-On MQTT (Keep-Alive 60s)**. Memungkinkan pengiriman **Instant Emergency Alert** jika terdeteksi suhu panas ekstrem ($> 70^\circ\text{C}$) tanpa menunggu siklus 30 menit.
  - **Estimasi Kuota:** Total konsumsi hanya $\approx 2 - 3\text{ MB / bulan}$ (sangat aman di dalam paket M2M 25–50 MB).

### [Status: SELESAI] Desain PCB 2-Layer Custom (KiCad 8.0)
- **Tanggal & Inisiator:** `[26-08-2026]` - Pascol & Agent
- **Ide:** Menggantikan rangkaian breadboard yang rentan kendor dengan papan PCB 2-layer industri yang kompak dan aman dari gangguan elektromagnetik gardu.
- **Hasil & Keputusan:** **[SELESAI / 100% LULUS AUDIT]**
  - Ukuran PCB: $114.50\text{ mm} \times 87.00\text{ mm}$ (Layer `Edge.Cuts`).
  - 4x Lubang Baut M3 simetris dengan margin tepi $4.50\text{ mm}$.
  - Jalur daya $+5\text{V}$ ($1.20\text{ mm}$) sanggup menahan burst 2A transmisi 4G LTE, $+3.3\text{V}$ ($0.60\text{ mm}$).
  - Solid Ground Plane lempengan tembaga di layer bawah (`B.Cu`).
  - Lulus DRC (Design Rule Check) 0 Errors & 0 Unrouted Nets.

### [Status: SELESAI] Multi-Drop I2C Addressing untuk 3x Sensor Suhu Infrared (MLX90614)
- **Tanggal & Inisiator:** `[28-08-2026]` - Pascol & Agent
- **Ide:** Mengubah alamat EEPROM internal sensor agar 3 sensor suhu busbar dapat berjalan bersamaan di 1 pasang jalur kabel I2C (`GPIO 21 SDA` & `GPIO 22 SCL`).
- **Hasil & Keputusan:** **[SELESAI / HARDWARE TESTED]**
  - Alamat permanen yang terkonfigurasi:
    - **Fasa R:** `0x5A`
    - **Fasa S:** `0x5B`
    - **Fasa T:** `0x5C`
  - Berhasil diuji coba di projectboard membaca suhu 3-fasa secara independen dan simultan tanpa tabrakan sinyal.

### [Status: SELESAI] Integrasi Pembacaan 3-Fasa Lengkap (KWH Fort FCN3000)
- **Tanggal & Inisiator:** `[28-08-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI]** Menggunakan Multi-Register Block Read (`0x0042` & `0x0056`) dan timing proteksi `Serial2.flush()` pada MAX485 DE/RE di `Code/Firmware/src/main.cpp`.

### [Status: TERINTEGRASI] Pengembangan Aplikasi Android GAPIN
- **Tanggal & Inisiator:** `[28-08-2026]` - Benedicta Alfiola
- **Hasil & Keputusan:** **[TERINTEGRASI]** Codebase Android Kotlin Jetpack Compose ditambahkan di `Code/aplikasi/` dengan komponen `ThermalCards`, `PhaseCards`, `MLTab`, `NodeTab`, dan Material 3 UI.

### [Status: TERINTEGRASI] Pembuatan & Refactoring Dashboard Web App (Next.js)
- **Tanggal & Inisiator:** `[12-08-2026]` - Benedicta Alfiola & Pascol
- **Hasil & Keputusan:** **[TERINTEGRASI]** File monolitik `page.tsx` telah berhasil dipecah menjadi komponen modular di `src/components/`.

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good
- `[01-09-2026]` **Power & SIM Ready:** Catu daya 5V 3A dan pemilihan kartu Indosat M2M siap mendukung operasional 24/7 tanpa risiko *brownout* atau kehabisan kuota.
- `[01-09-2026]` **Payload Efficiency:** Format JSON Short Keys (~140 B) memangkas beban transmisi dengan konsumsi data total $< 3\text{ MB/bulan}$.
- `[31-08-2026]` **Multi-Drop I2C & PCB:** 3x Sensor MLX90614 sukses membaca suhu simultan dan desain PCB 2-layer siap cetak.
- `[31-08-2026]` **Android & Web App:** Keduanya siap menerima format JSON data real-time dari gardu.

### 🟡 The Bad
- `[01-09-2026]` **Simulasi Beban Meja:** Pengujian Modbus di meja kerja saat ini masih mengandalkan stopkontak 1-fasa (Fasa R saja yang terukur $\approx 220\text{V}$, Fasa S dan T bernilai $0.0\text{V}$ hingga alat dipasang di trafo 3-fasa PLN).
- `[01-09-2026]` **Pengujian AT-Command Modem:** Kode AT-Command untuk integrasi modem A7670C ke broker MQTT sedang dalam persiapan implementasi di firmware.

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
| 🟡 | `01-09-2026` | Potensi pemotongan bit CRC UART pada switching pin DE/RE MAX485 | Menambahkan instruksi `Serial2.flush()` sebelum pin `DE/RE` ditarik ke `LOW`. | `DONE` | `31-08-2026` |
| 🟢 | `01-09-2026` | Inefisiensi polling 8x query terpisah pada Modbus | Mengganti menjadi Multi-Register Block Read (6 register tegangan & 6 register arus). | `DONE` | `31-08-2026` |
