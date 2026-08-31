# GAPIN — Sistem Monitoring & Pemantauan Gardu PLN

Repositori ini berisi kode sumber, aplikasi pemantauan, dan desain perangkat keras untuk **GAPIN (Gardu Pintar PLN)** berbasis **ESP32**, **Modbus RS485**, **Sensor Infrared Thermal 3-Fasa**, dan **Telemetri 4G LTE**.

Sistem ini berfungsi sebagai sentral cerdas di gardu trafo distribusi PLN untuk memantau kualitas kelistrikan (Tegangan, Arus, Frekuensi, Daya) serta mendeteksi potensi *overheating* busbar fasa R-S-T secara non-kontak sebelum terjadi kegagalan trafo.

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
                              └────────────────┬────────────────┘
                                               │ (4G LTE / SIMCom A7670C)
                                               ▼
                                      [ MQTT Broker / Cloud ]
                                               │
                      ┌────────────────────────┴────────────────────────┐
                      ▼                                                 ▼
          [ Web Dashboard (Next.js) ]                     [ Android App (Jetpack Compose) ]
          📁 Code/webapp/                                 📁 Code/aplikasi/
```

### 🧩 Komponen Perangkat Keras:
1. **ESP32 Microcontroller (DevKit V1 / WROOM-32U):** Otak pengendali firmware berbasis C++ di environment PlatformIO.
2. **KWH Meter Industri (Fort FCN3000):** Pengukur parameter listrik 3-fasa berakurasi tinggi via Modbus RTU 9600 bps.
3. **Konverter RS485 (MAX485):** Transceiver serial diferensial half-duplex dengan kendali otomatis arah data.
4. **3x Sensor Suhu Infrared (MLX90614 / GY-906):** Sensor radiasi termal non-kontak terkalibrasi:
   - **Fasa R:** Alamat I2C `0x5A`
   - **Fasa S:** Alamat I2C `0x5B`
   - **Fasa T:** Alamat I2C `0x5C`
5. **RTC DS3231:** Jam presisi real-time I2C (`0x68`) untuk time-stamping data offline.
6. **Modem 4G LTE (SIMCom A7670C):** Modul komunikasi seluler berkecepatan tinggi untuk transmisi JSON data ke cloud.
7. **Custom 2-Layer PCB:** Papan sirkuit cetak berukuran $114.50\text{ mm} \times 87.00\text{ mm}$ dengan jalur power tebal 1.2mm dan lempengan Ground Plane (`B.Cu`).

---

## 📂 Struktur Repositori (Monorepo)

```text
GAPIN/
├── Code/
│   ├── Firmware/           # Firmware ESP32 C++ (PlatformIO)
│   │   ├── src/main.cpp    # Master Controller Loop (Modbus + 3x IR)
│   │   └── platformio.ini  # Konfigurasi board & dependencies
│   ├── webapp/             # Web Dashboard Operator (Next.js / TypeScript)
│   │   └── src/components/ # Komponen UI Modular (Header, Phase, Thermal, Charts)
│   └── aplikasi/           # Aplikasi Mobile Android Teknisi (Kotlin / Jetpack Compose)
│       └── app/src/main/   # UI Material 3, ViewModel, & Data Models
├── DesainPCB/              # Desain Hardware PCB 2-Layer (KiCad 8.0)
│   ├── DesainPCB.kicad_pcb # Layout PCB, Footprint, & Edge.Cuts
│   └── DesainPCB.kicad_sch # Skematik Sirkuit GAPIN
├── Docs/                   # Dokumentasi, Gambar Desain, & Backup Kode
├── WHITEBOARD.md           # Grand Plan, Log Ide, & Status Tracker Proyek
└── RULEBOOK.md             # Konstitusi Aturan Main & Gitflow Workflow
```

---

## 🛠 Panduan Kompilasi & Pengujian Firmware

### 1. Prasyarat:
* Pastikan **VS Code** terpasang dengan ekstensi **PlatformIO IDE**.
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
- **The Good**: Desain PCB 2-Layer ($114.5 \times 87\text{ mm}$) 100% lulus audit. 3x Sensor suhu IR berhasil dialamatkan (`0x5A`, `0x5B`, `0x5C`) dan teruji live. Webapp dan Aplikasi Android sudah termodularisasi dengan UI PLN modern. Modem 4G LTE A7670C sudah siap diuji.
- **The Bad**: Simulasi beban di meja kerja saat ini baru mencakup 1 fasa (Fasa R $\approx 220\text{V}$), fasa S dan T akan aktif penuh saat dipasang di trafo 3-fasa PLN.
- **The Ugly**: Integrasi transmisi 4G MQTT dari lapangan ke backend cloud perlu dipastikan tahan terhadap *signal loss* dan *network drops*.
