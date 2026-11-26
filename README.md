# GAPIN — Sistem Monitoring & Pemantauan Gardu PLN

Repositori ini berisi kode sumber, aplikasi pemantauan, service backend, dan desain perangkat keras untuk **GAPIN (Gardu Pintar PLN)** berbasis **ESP32**, **Modbus RS485**, **Sensor Infrared Thermal 3-Fasa**, dan **Telemetri 4G LTE**.

Sistem ini berfungsi sebagai sentral cerdas di gardu trafo distribusi PLN untuk memantau kualitas kelistrikan (Tegangan, Arus, Frekuensi, Daya) serta mendeteksi potensi *overheating* busbar fasa R-S-T secara non-kontak sebelum terjadi kegagalan trafo.

> [!IMPORTANT]
> **Untuk Tim Penerus / Teknisi PT PLN (Persero) UP3 Mojokerto:**  
> Panduan lengkap status proyek, detail pinout PCB, ontologi komponen, daftar belanja komponen (*BOM*), perbandingan opsi desain PCB (2-Layer Pabrik vs 1-Layer Etsa), *troubleshooting* RS-485 & modem, bedah kode lengkap, serta SOP lanjutan hingga instalasi gardu tersedia pada **[`BLUEPRINT.md`](./BLUEPRINT.md)**.

---

## 🏗 Arsitektur Sistem & Perangkat Keras

```
                  ┌─────────────────────────────────────────────────────────┐
                  │                 GARDU TRAFO DISTRIBUSI PLN              │
                  └────────────┬───────────────────────────────┬────────────┘
                               │ (Tegangan/Arus 3-Fasa)        │ (Suhu Busbar R-S-T)
                               ▼                               ▼
                     [ KWH Meter FCN3000 ]          [ 3x MLX90614 IR Sensor ]
                               │ (Modbus RS485)                │ (I2C: 0x5A, 0x5B, 0x5C)
                               └───────────────┬───────────────┘
                                               │
                                               ▼
                              ┌─────────────────────────────────┐
                              │     ESP32 MASTER CONTROLLER     │
                              │     (Custom 2-Layer PCB GAPIN)  │
                              │     [ Power Supply: 5V 3A SMPS ]│
                              └────────────────┬────────────────┘
                                               │ (4G LTE / Indosat Cisco Jasper M2M)
                                               ▼
                                  [ MQTT Broker / Cloud Server ]
                                  (Payload JSON Short Keys ~140B)
                                               │
                       ┌───────────────────────┼───────────────────────┐
                       ▼                       ▼                       ▼
           [ Web Dashboard (Next.js) ] [ Android App (Compose) ] [ Backend & Time-Series DB ]
           📁 Code/webapp/             📁 Code/aplikasi/          📁 Code/backend/
           (Incl. Network & CSQ Card)  (Incl. Network & CSQ Card) (Node.js/Express & SQLite)
```

---

## 🔌 Spesifikasi Pin & Skema Penyambungan Perangkat Keras

### 📌 Tabel Pemetaan Pin ESP32 (Master Pinout):

| Periferal / Modul | Pin Modul | Pin ESP32 | Protokol / Tegangan | Keterangan Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| **Catu Daya Sistem** | `+5V` (VCC)<br>`GND` | `5V (VIN)`<br>`GND` | DC 5V 3A (SMPS) | Terminal Daya Utama `J9` + Elco $100\mu\text{F}$ (`C1`) |
| **KWH Meter (MAX485)** | `RO` (Receiver Out)<br>`DI` (Driver In)<br>`DE` & `RE` (Jumper)<br>`VCC` / `GND` | `GPIO 16 (RX2)`<br>`GPIO 17 (TX2)`<br>`GPIO 4`<br>`5V` / `GND` | UART2 (Serial2)<br>9600 bps, 8-N-1 | Komunikasi Modbus RTU ke KWH Meter Fort FCN3000 |
| **3x Sensor IR Busbar**<br>*(MLX90614 GY-906)* | `SDA` (Semua)<br>`SCL` (Semua)<br>`VIN` (Semua)<br>`GND` (Semua) | `GPIO 21 (SDA)`<br>`GPIO 22 (SCL)`<br>`3.3V`<br>`GND` | I2C Bus (Paralel)<br>Frekuensi 100 kHz | • Fasa R: Alamat `0x5A`<br>• Fasa S: Alamat `0x5B`<br>• Fasa T: Alamat `0x5C` |
| **RTC DS3231** | `SDA`<br>`SCL`<br>`VCC`<br>`GND` | `GPIO 21 (SDA)`<br>`GPIO 22 (SCL)`<br>`3.3V` / `5V`<br>`GND` | I2C Bus (Alamat `0x68`) | *Real-Time Clock* untuk *time-stamping* data |
| **Modem 4G LTE**<br>*(SIMCom A7670C)* | `TXD`<br>`RXD`<br>`PWK / PEN`<br>`VIN`<br>`GND` | `GPIO 14 (RX1)`<br>`GPIO 27 (TX1)`<br>`GPIO 12`<br>`5V` (Direct PSU)<br>`GND` | UART1 (Serial1)<br>115200 bps | Telemetri Seluler MQTT (Indosat Cisco Jasper M2M) |
| **Indikator Sistem** | Anoda (+) | `GPIO 2` | Digital Output | LED Heartbeat / Status Pemrosesan |

---

### 📐 Skema Sambungan Fisik (Wiring Diagram):

#### 1. Rangkaian Komunikasi Modbus RS485 (KWH Meter $\leftrightarrow$ MAX485 $\leftrightarrow$ ESP32)
```
┌────────────────────────┐                   ┌────────────────────────┐                   ┌────────────────────────┐
│  KWH METER FORT FCN3000│                   │      MODUL MAX485      │                   │     ESP32 DEVKIT V1    │
├────────────────────────┤                   ├────────────────────────┤                   ├────────────────────────┤
│ Terminal A (RS485+) ───┼───────────────────┼──► Pin A               │                   │                        │
│ Terminal B (RS485-) ───┼───────────────────┼──► Pin B               │                   │                        │
│                        │                   │                        │                   │                        │
│                        │                   │    Pin RO (Data Keluar)├───────────────────┼──► GPIO 16 (RX2)       │
│                        │                   │    Pin DI (Data Masuk) ├───────────────────┼──► GPIO 17 (TX2)       │
│                        │                   │    Pin DE & RE (Jumper)├───────────────────┼──► GPIO 4 (Arah Kirim) │
│                        │                   │    Pin VCC ────────────┼───────────────────┼──► 5V                  │
│                        │                   │    Pin GND ────────────┼───────────────────┼──► GND                 │
└────────────────────────┘                   └────────────────────────┘                   └────────────────────────┘
```

#### 2. Rangkaian Multi-Drop I2C Bus (3x Sensor Suhu IR + RTC DS3231)
```
┌────────────────────────┐
│     ESP32 DEVKIT V1    │
├────────────────────────┤
│ GPIO 21 (SDA) ─────────┼──────┬──────────────────────┬──────────────────────┬──────────────────────┐
│ GPIO 22 (SCL) ─────────┼───┐  │                      │                      │                      │
│ 3.3V          ─────────┼─┐ │  │                      │                      │                      │
│ GND           ─────────┼─┼─┼──┼───────────────────┐  │                      │                      │
└────────────────────────┘ │ │  │                   │  │                      │                      │
                           │ │  ▼                   ▼  ▼                      ▼  ▼                   ▼  ▼
                     ┌─────┴─┴──────┐         ┌─────┴──┴─────┐          ┌─────┴──┴─────┐       ┌─────┴──┴─────┐
                     │ RTC DS3231   │         │ IR SENSOR R  │          │ IR SENSOR S  │       │ IR SENSOR T  │
                     │ (Alamat 0x68)│         │ (Alamat 0x5A)│          │ (Alamat 0x5B)│       │ (Alamat 0x5C)│
                     └──────────────┘         └──────────────┘          └──────────────┘       └──────────────┘
```

#### 3. Rangkaian Modem 4G LTE SIMCom A7670C
```
┌─────────────────────────────────┐                     ┌───────────────────────────────┐
│     MODEM 4G SIMCOM A7670C      │                     │        ESP32 DEVKIT V1        │
│   (Indosat Cisco Jasper M2M)    │                     │                               │
├─────────────────────────────────┤                     ├───────────────────────────────┤
│ Pin 1: VIN (5V Daya Tinggi)     │ ◄───────────────────┼── Sumber 5V PSU Eksternal     │
│ Pin 2: GND                      │ ◄───────────────────┼── GND Bersama (Common Ground) │
│ Pin 3: TXD (Kirim ke ESP32)     │ ────────────────────┼──► GPIO 14 (RX1)              │
│ Pin 4: RXD (Terima dari ESP32)  │ ◄───────────────────┼─── GPIO 27 (TX1)              │
│ Pin 5: PEN / PWK (Power Key)    │ ◄───────────────────┼─── GPIO 12                    │
└─────────────────────────────────┘                     └───────────────────────────────┘
*(Catatan: Sisi hijau modul A7670C dengan slot Nano-SIM & konektor antena IPEX wajib menghadap ke atas).*
```

---

## 📡 Format Payload Telemetri (JSON Level 1 - Short Keys)

Payload dikirim secara periodik (setiap 30 menit) serta seketika saat terjadi kondisi darurat (*threshold alarm*):

```json
{
  "id": "G01",
  "ts": 1788244200,
  "vr": 220.5, "vs": 221.2, "vt": 219.8,
  "ir": 4.82,  "is": 0.0,   "it": 0.0,
  "tr": 31.4,  "ts_t": 29.8,"tt": 28.9,
  "p": 1064,   "f": 50.0,   "st": 0,
  "csq": 24,   "kb": 2150
}
```
* **Ukuran per Transmisi:** $\approx 140\text{ Byte}$
* **Estimasi Total Kuota Bulanan:** $\approx 2 - 3\text{ MB / bulan}$ (termasuk MQTT Keep-Alive).
* **Network Health Tracking:** Melaporkan kekuatan sinyal seluler `csq` (0-31) dan akumulasi pemakaian kuota `kb` (tersimpan persisten di Flash NVS ESP32).

---

## 📂 Struktur Repositori (Monorepo)

```text
GAPIN/
├── Code/
│   ├── Firmware/           # Firmware ESP32 C++ (PlatformIO)
│   │   ├── src/main.cpp    # Master Controller Loop (Modbus 3-Fasa + 3x IR)
│   │   └── platformio.ini  # Konfigurasi board & dependencies
│   ├── backend/            # Service Backend, Time-Series Database & Express REST Server (Node.js)
│   │   ├── db.js           # SQLite Time-Series Storage Connector (PostgreSQL / TimescaleDB Ready)
│   │   ├── mqttCollector.js# Worker Daemon 24/7 Pengumpul Telemetri MQTT
│   │   ├── gdriveSync.js   # Modul Sinkronisasi Google Drive (Standby Folder ID 1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW)
│   │   └── server.js       # REST API Endpoints (Health, Telemetry Latest/History, Cisco SIM Quota)
│   ├── webapp/             # Web Dashboard Operator (Next.js / TypeScript)
│   │   └── src/components/ # Komponen UI Modular (Header, Phase, Thermal, Charts, NetworkCard)
│   └── aplikasi/           # Aplikasi Mobile Android Teknisi (Kotlin / Jetpack Compose)
│       └── app/src/main/   # UI Material 3, ViewModel, & Data Models
├── DesainPCB/              # Desain Hardware PCB 2-Layer (KiCad 8.0)
│   ├── DesainPCB.kicad_pcb # Layout PCB, Footprint, & Edge.Cuts
│   └── DesainPCB.kicad_sch # Skematik Sirkuit GAPIN
├── Docs/                   # Dokumentasi, Estimasi Payload, Gambar & Blueprint Assets
├── BLUEPRINT.md            # Master Engineering Blueprint & Panduan Handover PLN
├── WHITEBOARD.md           # Grand Plan, Log Ide, & Status Tracker Proyek
└── RULEBOOK.md             # Konstitusi Aturan Main & Gitflow Workflow
```

---

## 🛠 Panduan Kompilasi & Pengujian Firmware

### 1. Prasyarat:
* Pastikan **VS Code / Antigravity IDE** terpasang dengan ekstensi **PlatformIO IDE**.
* Dependensi library otomatis diunduh saat build:
  * `4-20ma/ModbusMaster@^2.0.1`
  * `adafruit/Adafruit MLX90614 Library@^2.1.5`

### 2. Kompilasi & Upload:
1. Hubungkan ESP32 ke laptop via kabel USB.
2. Klik tombol centang (`✓`) di status bar bawah untuk **Build**.
3. Klik tombol panah (`→`) di status bar bawah untuk **Upload**.
4. Klik ikon steker (`🔌`) untuk membuka **Serial Monitor** pada kecepatan **115200 baud**.

---

## 📜 SOP Keselamatan Kelistrikan (High Voltage)

1. **DILARANG KERAS** menyentuh terminal kabel tegangan tinggi (Ua, Ub, Uc, Un) pada KWH Meter saat terhubung ke tegangan 220V/380V.
2. Pastikan baut terminal kabel kencang dan terpasang rapi untuk mencegah percikan api atau korsleting.
3. Selalu uji firmware pada tegangan rendah atau uji sensor suhu sebelum mengintegrasikannya ke gardu aktif.

---

## 📊 Whiteboard Progress Tracker

### GAPIN Project Status
- **The Good**: Desain PCB 2-Layer ($114.5 \times 87\text{ mm}$) 100% lulus audit. 3x Sensor suhu IR berhasil dialamatkan (`0x5A`, `0x5B`, `0x5C`) dan teruji live. Service Backend & Time-Series DB (`Code/backend`) siap dengan daemon MQTT & Google Drive sync standby module.
- **The Bad**: Simulasi beban di meja kerja saat ini baru mencakup 1 fasa (Fasa R $\approx 220\text{V}$), fasa S dan T akan aktif penuh saat dipasang di trafo 3-fasa PLN.
- **The Ugly**: Integrasi transmisi 4G MQTT dari lapangan ke backend cloud perlu dipastikan tahan terhadap *signal loss* dan *network drops*.
