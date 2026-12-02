# ⚡ GAPIN — Gardu Pintar Integrasi Telemetri IoT 4G LTE

**Sistem Monitoring & Pemantauan Gardu Trafo Distribusi 3-Fasa Real-Time**  
**PT PLN (Persero) UID Jawa Timur — UP3 Mojokerto** | **Lead Engineer:** Benedictus Pascal

![Status](https://img.shields.io/badge/Status-Pre--Deployment_(Bench_Verified)-0284C7?style=for-the-badge)
![Hardware](https://img.shields.io/badge/Node-ESP32_%2B_A7670C_%2B_FCN300-059669?style=for-the-badge)
![MQTT](https://img.shields.io/badge/Telemetry-EMQX_Cloud_TLS_8883-0F172A?style=for-the-badge)
![PCB](https://img.shields.io/badge/KiCad_2--Layer-DRC_0_Errors-FDB913?style=for-the-badge&logoColor=0F172A)
![License](https://img.shields.io/badge/License-MIT-334155?style=for-the-badge)

**GAPIN (*Gardu Pintar*)** adalah sentral telemetri IoT berbasis **ESP32**, **Modbus RTU RS-485**, **3× Sensor Infrared Thermal Non-Kontak (`MLX90614`)**, dan **Telemetri 4G LTE (`SIMCom A7670C`)** *(dengan Wi-Fi Fallback otomatis)* untuk memantau kualitas kelistrikan gardu distribusi PLN (Tegangan, Arus, Frekuensi, Daya Aktif) serta mendeteksi potensi *overheating* busbar fasa R-S-T sebelum terjadi gangguan trafo.

> [!IMPORTANT]
> **Untuk Tim Penerus / Teknisi PT PLN (Persero) UP3 Mojokerto:**  
> - **Baru mulai dari nol (belum terbiasa Git, VS Code, Node.js, KiCad, atau Android Studio)?** Baca **[`PANDUAN.md`](./PANDUAN.md)** untuk tutorial langkah demi langkah dari instalasi hingga *smoke test*.
> - **Panduan teknis lengkap (pinout PCB `J1`–`J11`, ontologi komponen, *BOM*, perbandingan PCB 2-Layer vs 1-Layer, bedah kode, & pengembangan lanjutan):** Baca **[`BLUEPRINT.md`](./BLUEPRINT.md)**.

> [!WARNING]
> **Wajib Konfigurasi Kredensial Sebelum Menjalankan Proyek:**  
> Repositori ini tidak menyimpan kredensial produksi. Sebelum *build* atau menjalankan sistem, salin dan isi **3 berkas konfigurasi lokal** dari template-nya:
> 1. **Firmware ESP32:** [`Code/Firmware/include/secrets.h.example`](./Code/Firmware/include/secrets.h.example) $\to$ `secrets.h` *(User/Pass MQTT EMQX & Wi-Fi fallback)*
> 2. **Backend Node.js:** [`Code/backend/.env.example`](./Code/backend/.env.example) $\to$ `.env` *(EMQX Broker, PostgreSQL opsional, & Google Drive OAuth2)*
> 3. **Web Dashboard:** [`Code/webapp/.env.example`](./Code/webapp/.env.example) $\to$ `.env.local` *(EMQX WSS URL & User/Pass MQTT)*
>
> Panduan langkah demi langkah membuat akun/user **EMQX Cloud Console** dan **OAuth2 Google Drive** tersedia pada **[`BLUEPRINT.md` (Sub-bab 6.6)](./BLUEPRINT.md#66-tutorial-setup-emqx-cloud-console--oauth2-google-drive)**.

---

## 🏗 Arsitektur Sistem *End-to-End*

![Arsitektur End-to-End Project GAPIN](./Docs/Blueprint_Assets/arsitektur_end_to_end_gapin.png)

```text
                  ┌─────────────────────────────────────────────────────────┐
                  │                 GARDU TRAFO DISTRIBUSI PLN              │
                  └────────────┬───────────────────────────────┬────────────┘
                               │ (Tegangan/Arus 3-Fasa)        │ (Suhu Busbar R-S-T)
                               ▼                               ▼
                     [ KWH Meter FORT FCN300 ]      [ 3x MLX90614 IR Sensor ]
                               │ (Modbus RS485)                │ (I2C: 0x5A, 0x5B, 0x5C)
                               └───────────────┬───────────────┘
                                               │
                                               ▼
                              ┌─────────────────────────────────┐
                              │     ESP32 MASTER CONTROLLER     │
                              │     (Custom 2-Layer PCB GAPIN)  │
                              │  [ 4G LTE Primary / Wi-Fi Gate ]│
                              └────────────────┬────────────────┘
                                               │ (MQTTS TLS Port 8883)
                                               ▼
                                  [ EMQX Cloud Serverless ]
                                  (Payload JSON Short Keys ~214B)
                                               │
                       ┌───────────────────────┼───────────────────────┐
                       ▼                       ▼                       ▼
           [ Web Dashboard (Next.js) ] [ Backend & Time-Series ] [ Android App (Compose) ]
           📁 Code/webapp/             📁 Code/backend/          📁 Code/aplikasi/
           (Live WSS + Shift Logbook)  (Express + SQLite/PG)     (Material 3 Prototype)
```

---

## 🖥️ Galeri Perangkat Keras & Antarmuka

| Desain PCB 2-Layer (KiCad 10 — DRC 0 Error) | Web Dashboard Operator (Next.js 16) |
| :---: | :---: |
| ![PCB 3D Layout](./Docs/Blueprint_Assets/pcb_layout_3d.png) | ![Web Dashboard Utama](./Docs/Blueprint_Assets/ui_dashboard_utama.jpg) |

| Peta GIS & Pemantauan Gardu UP3 Mojokerto | Purwarupa Android SCADA Mobile (Kotlin) |
| :---: | :---: |
| ![Peta GIS Gardu](./Docs/Blueprint_Assets/ui_peta_gis.jpg) | ![Android Mobile UI](./Docs/Blueprint_Assets/ui_android_mobile.jpg) |

---

## 🔌 Spesifikasi Pin & Skema Penyambungan Perangkat Keras

### 📌 Tabel Pemetaan Pin ESP32 (Master Pinout)

| Periferal / Modul | Pin Modul | Pin ESP32 | Protokol / Tegangan | Keterangan Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| **Catu Daya Sistem** | `+5V` (VCC)<br>`GND` | `5V (VIN)`<br>`GND` | DC 5V 6A (SMPS) | Terminal Daya Utama `J9` + Elco $100\mu\text{F}$ (`C1`) + `100 nF` (`C2`) |
| **KWH Meter (`MAX485`)** | `RO` (Receiver Out)<br>`DI` (Driver In)<br>`DE` & `RE` (Jumper)<br>`VCC` / `GND` | `GPIO 16 (RX2)`<br>`GPIO 17 (TX2)`<br>`GPIO 4`<br>`5V` / `GND` | UART2 (`Serial2`)<br>9600 bps, 8-N-1 | Komunikasi Modbus RTU ke KWH Meter Fort FCN300 |
| **3× Sensor IR Busbar**<br>*(MLX90614 GY-906)* | `SDA` (Semua)<br>`SCL` (Semua)<br>`VIN` / `GND` | `GPIO 21 (SDA)`<br>`GPIO 22 (SCL)`<br>`3.3V` / `GND` | I2C Bus (Paralel)<br>Pull-up `4,7 kΩ` | • Fasa R: `0x5A`<br>• Fasa S: `0x5B`<br>• Fasa T: `0x5C` |
| **RTC DS3231** | `SDA` / `SCL`<br>`VCC` / `GND` | `GPIO 21` / `GPIO 22`<br>`3.3V` / `GND` | I2C Bus (`0x68`) | *Real-Time Clock* untuk *time-stamping* data |
| **Modem 4G LTE**<br>*(SIMCom A7670C)* | `TXD` / `RXD`<br>`PWK / PEN`<br>`VIN` / `GND` | `GPIO 14 (RX1)` / `GPIO 27 (TX1)`<br>`GPIO 12`<br>`5V` (PSU) / `GND` | UART1 (`Serial1`)<br>115200 bps | Telemetri Seluler MQTTS (Telkomsel 4G / M2M) |
| **Indikator Sistem** | Anoda (+) | `GPIO 2` | Digital Output | LED Heartbeat / Status Pemrosesan |

### 📐 Skema Sambungan Fisik (Ringkas)
- **Modbus RS-485:** `FCN300 Pin 58 (A)` $\leftrightarrow$ `MAX485 A`, `FCN300 Pin 59 (B)` $\leftrightarrow$ `MAX485 B`, `RO` $\to$ `GPIO 16`, `DI` $\leftarrow$ `GPIO 17`, `DE/RE` $\leftarrow$ `GPIO 4`.
- **I2C Bus:** Paralel `GPIO 21 (SDA)` & `GPIO 22 (SCL)` + pull-up `4,7 kΩ` ke `+3.3V` menuju `RTC DS3231 (0x68)` dan `3× MLX90614 (0x5A, 0x5B, 0x5C)`.
- **Modem A7670C:** `TXD` $\to$ `GPIO 14`, `RXD` $\leftarrow$ `GPIO 27`, `PWK` $\leftarrow$ `GPIO 12` *(4G-Primary; otomatis fallback ke Wi-Fi hanya jika modem tidak tersedia/gagal pulih, dan mengecek ulang modem tiap 5 menit)*.

---

## 📡 Format Payload Telemetri (JSON Short Keys)

Dikirim setiap **10 detik** atau seketika saat terjadi lonjakan (*delta-trigger* $\Delta V \ge 10\text{ V}$, $\Delta T \ge 2^\circ\text{C}$, atau perubahan status K3) ke topik `gapin/gardu/G01/telemetry`:

```json
{
  "id": "G01",
  "ts": 1795679462,
  "vr": 220.5, "vs": 221.2, "vt": 219.8,
  "ir": 4.82,  "is": 4.65,  "it": 4.91,
  "tr": 31.4,  "ts_t": 29.8,"tt": 28.9, "amb": 28.5,
  "p": 1064.0, "f": 50.00,  "csq": 24,  "st": 0,
  "mb": 0,     "rtc": 1,    "kb": 2150,
  "q_rem": 3070.0, "q_pct": 99.9
}
```

---

## 🚀 Panduan Menjalankan Proyek (*Quick Start*)

### 1. Firmware ESP32 (`Code/Firmware/`)
- Buka folder `Code/Firmware` di **VS Code / PlatformIO IDE**.
- Salin `include/secrets.h.example` menjadi `include/secrets.h` lalu isi kredensial EMQX & Wi-Fi fallback.
- Dependensi diunduh otomatis via `platformio.ini`: `ModbusMaster@^2.0.1`, `Adafruit MLX90614 Library@^2.1.5`, `PubSubClient@^2.8`.
- Klik **Build (`✓`)** $\to$ **Upload (`→`)** $\to$ **Serial Monitor (`115200 baud`)**.

### 2. Backend Node.js (`Code/backend/`)
```powershell
cd Code/backend
copy .env.example .env   # lalu isi kredensial EMQX & Google OAuth2
npm install
npm start                # berjalan di http://localhost:5000
```

### 3. Web Dashboard Next.js (`Code/webapp/`)
```powershell
cd Code/webapp
copy .env.example .env.local   # lalu isi NEXT_PUBLIC_MQTT_*
npm install
npm run dev                    # berjalan di http://localhost:3000
```

---

## 📂 Struktur Repositori & Tata Kelola Dokumentasi

```text
GAPIN/
├── Code/
│   ├── Firmware/           # Firmware ESP32 C++ (PlatformIO) + simulator/
│   ├── backend/            # Express REST API, MQTT Collector & SQLite/PostgreSQL
│   ├── webapp/             # Web Dashboard Operator (Next.js 16 / TypeScript)
│   └── aplikasi/           # Aplikasi Mobile Android Teknisi (Kotlin / Compose)
├── DesainPCB/              # Desain PCB 2-Layer KiCad 10 + Gerber_GAPIN_Production_Ready.zip
├── Docs/                   # Dokumentasi teknis, datasheet, & Blueprint_Assets/
├── BLUEPRINT.md            # Master Engineering Blueprint & Panduan Handover PLN
├── PANDUAN.md              # Panduan Pemula dari Nol (Git, VS Code, KiCad, & FAQ)
├── WHITEBOARD.md           # Grand Plan, Roadmap 4 Pilar & Status Tracker
├── RULEBOOK.md             # Konstitusi Aturan Main, Keamanan & Gitflow Workflow
└── LICENSE                 # MIT License
```

---

## 📜 SOP Keselamatan Kelistrikan (High Voltage)

1. **DILARANG KERAS** menyentuh terminal kabel tegangan tinggi (`Ua`, `Ub`, `Uc`, `Un`) pada KWH Meter saat terhubung ke tegangan 220V/380V.
2. Pastikan baut terminal kabel kencang dan terpasang rapi untuk mencegah percikan api atau korsleting.
3. Selalu uji firmware pada tegangan rendah / meja uji sebelum mengintegrasikannya ke panel PHB-TR gardu aktif.

---

## 👥 Tim & Lisensi (*Team & Licensing*)

| Peran | Nama | Kontribusi Utama |
| :--- | :--- | :--- |
| **Lead Engineer & System Architect** | **Benedictus Pascal** | Arsitektur End-to-End, Firmware ESP32 (`main.cpp`), Desain PCB KiCad, Backend Node.js, Web Dashboard Next.js, Aplikasi Android, & Dokumentasi Handover |
| **Institusi Mitra** | **PT PLN (Persero) UP3 Mojokerto** | Fasilitasi objek uji gardu distribusi, KWH Meter `FORT FCN300`, & supervisi lapangan |

- **⚖️ Lisensi Kode Sumber:** Dilisensikan di bawah **[MIT License](./LICENSE)** (`Copyright (c) 2026 Benedictus Pascal`).

---

**PT PLN (Persero) Unit Induk Distribusi Jawa Timur — UP3 Mojokerto**  
*Lead Engineer: **Benedictus Pascal***
