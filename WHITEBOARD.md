# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan. *(Status: ACHIEVED)*
> 2. Desain PCB 2-Layer lulus DRC 100% dan siap difabrikasi. *(Status: ACHIEVED)*
> 3. Data terkirim stabil via 4G LTE ke MQTT Broker & tampil di Webapp / Android App. *(Status: IN PROGRESS)*

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip sejarah pemikiran tim.*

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
- **Ide:** Sensor MLX90614 bawaan pabrik semuanya memiliki alamat yang sama (`0x5A`). Dibutuhkan cara agar 3 sensor suhu busbar dapat berjalan bersamaan di 1 pasang jalur kabel I2C (`GPIO 21 SDA` & `GPIO 22 SCL`).
- **Hasil & Keputusan:** **[SELESAI / HARDWARE TESTED]**
  - Dibuatkan tool firmware pengubah alamat EEPROM internal (SMBus register `0x2E` dengan kalkulasi CRC-8 PEC).
  - Alamat permanen yang terkonfigurasi:
    - **Fasa R:** `0x5A` (Bawaan)
    - **Fasa S:** `0x5B` (Terkonfigurasi EEPROM)
    - **Fasa T:** `0x5C` (Terkonfigurasi EEPROM)
  - Berhasil diuji coba di projectboard membaca suhu 3-fasa secara independen dan simultan tanpa tabrakan sinyal.

### [Status: SELESAI] Integrasi Pembacaan 3-Fasa Lengkap (KWH Fort FCN3000)
- **Tanggal & Inisiator:** `[28-08-2026]` - Pascol & Agent
- **Ide:** Mengekspansi firmware Modbus untuk membaca seluruh parameter 3-fasa: Tegangan ($V_R, V_S, V_T$), Arus ($I_R, I_S, I_T$), Frekuensi ($Hz$), dan Total Daya ($Watt$).
- **Hasil & Keputusan:** **[SELESAI]** Terintegrasi di `Code/Firmware/src/main.cpp` dengan formatting dashboard live di Serial Monitor (115200 baud).

### [Status: TERINTEGRASI] Pengembangan Aplikasi Android GAPIN
- **Tanggal & Inisiator:** `[28-08-2026]` - Benedicta Alfiola
- **Ide:** Menyediakan antarmuka monitoring mobile berbasis Android native agar teknisi lapangan PLN dapat memantau kondisi gardu langsung dari smartphone.
- **Hasil & Keputusan:** **[TERINTEGRASI]** Codebase Android Kotlin Jetpack Compose ditambahkan di `Code/aplikasi/` dengan komponen `ThermalCards`, `PhaseCards`, `MLTab`, `NodeTab`, dan Material 3 UI.

### [Status: TERINTEGRASI] Pembuatan & Refactoring Dashboard Web App (Next.js)
- **Tanggal & Inisiator:** `[12-08-2026]` - Benedicta Alfiola & Pascol
- **Ide:** Membangun dashboard berbasis Next.js di direktori `Code/webapp/` untuk operator gardu.
- **Hasil & Keputusan:** **[TERINTEGRASI]** File monolitik `page.tsx` telah berhasil dipecah menjadi komponen modular di `src/components/` (`HeaderPanel`, `PhaseCards`, `ThermalCards`, `TelemetryCharts`, `MLTab`, `NodeTab`, `LineageTab`).

### [Status: IN PROGRESS] Telemetri 4G LTE & Pengiriman Data MQTT
- **Tanggal & Inisiator:** `[31-08-2026]` - Tim GAPIN
- **Ide:** Mengintegrasikan modem 4G LTE SIMCom A7670C (`GPIO 27 TX1`, `GPIO 14 RX1`, `GPIO 4 PWRKEY`) untuk mem-publish data JSON Kanonik ke MQTT Broker pusat PLN.

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good
- `[31-08-2026]` **Multi-Drop I2C:** 3x Sensor MLX90614 sukses membaca suhu busbar 3-Fasa secara simultan pada alamat `0x5A`, `0x5B`, `0x5C`.
- `[31-08-2026]` **Desain PCB:** Rancangan 2-layer KiCad ($114.5 \times 87.0\text{ mm}$) 100% lulus audit teknis, siap masuk pabrik cetak (JLCPCB/PCBWay).
- `[31-08-2026]` **Android & Web App:** Keduanya telah terstruktur rapi dan siap menerima format data JSON real-time dari gardu.
- `[31-08-2026]` **Hardware Arrival:** Modul modem 4G LTE A7670C sudah tiba di meja kerja dan siap diuji.

### 🟡 The Bad
- `[31-08-2026]` **Simulasi Beban Meja:** Pengujian Modbus di meja kerja saat ini masih mengandalkan stopkontak 1-fasa (Fasa R saja yang terukur $\approx 220\text{V}$, Fasa S dan T bernilai $0.0\text{V}$ hingga alat dipasang di trafo 3-fasa PLN).
- `[31-08-2026]` **Konektivitas MQTT:** Firmware saat ini masih berada di tahap serial output lokal dan belum mengaktifkan transmisi data via AT-Command modem A7670C.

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
