# GAPIN — KWH Meter Modbus Controller

Repositori ini berisi kode sumber dan desain perangkat keras untuk **Sistem Pemantauan Gardu PLN (GAPIN)** yang berjalan di atas perangkat **ESP32** dengan komunikasi **Modbus RS485**.

Aplikasi Firmware ini berfungsi sebagai otak lokal di gardu untuk membaca data tegangan, arus, daya, dan energi dari KWH Meter industri (seperti Fort FCN3000), dan nantinya akan mengabungkan fungsi IoT dan pengiriman data ke server.

---

## 🏗 Arsitektur Sistem & Perangkat Keras

Aplikasi ini bertindak sebagai *central controller* di lapangan:
1. **ESP32 Microcontroller**: Berjalan menggunakan C++ (Framework Arduino) di environment **PlatformIO**. Menangani konektivitas WiFi/IoT (mendatang) dan logika pembacaan.
2. **Module MAX485 (RS485 to TTL)**: Menjembatani sinyal serial dari ESP32 (UART) ke protokol diferensial RS485 yang dipahami oleh meteran industri.
3. **KWH Meter Industri (Fort FCN3000)**: Sensor utama yang membaca tegangan 220V/380V. Terhubung via kabel twisted pair A dan B ke module MAX485.
4. **Web Dashboard (Next.js)**: Antarmuka pengguna berbasis **Next.js** terintegrasi di dalam monorepo (direktori `Code/webapp`) untuk memonitor data kelistrikan secara *real-time*, modern, dan nyaman.
5. **Machine Learning Engine (Mendatang)**: Modul AI untuk menganalisa pola data kelistrikan dan memberikan insight otomatis untuk mempermudah operasional user.

### Tech Stack & Dependensi Hardware
*   **Language**: C++ (C++11/C++14), JavaScript/TypeScript (Next.js), Python (ML)
*   **Framework/Environment**: Arduino Framework via PlatformIO
*   **Library Utama**: `ModbusMaster` (untuk pembacaan register Modbus RTU)
*   **Desain Hardware**: KiCad 8.0 (Folder `DesainPCB/`)
*   **Web App (Frontend)**: Next.js (React)
*   **Machine Learning**: Python ecosystem (Jupyter / Scikit-Learn / TensorFlow)

---

## 🛠 Panduan Git & Kontribusi (Gitflow Workflow)

Proyek ini mengadopsi **Gitflow Workflow**. Branch `main` adalah zona terlarang untuk *commit* langsung pengembangan fitur.

### 1. Cara Cek Posisi Branch (Wajib Sebelum Ngoding)
Selalu jalankan ini di terminal:
```bash
git branch
```
*Pastikan ada tanda bintang `*` di sebelah nama branch Anda (misal: `* feature/modbus-read`). Jika Anda berada di `main`, SEGERA pindah branch!*

### 2. Mengirim Perubahan (Push)
Pastikan selalu menarik data terbaru dari `develop` sebelum mengirim pembaruan:
```bash
git pull origin develop
git add .
git commit -m "feat/fix/docs: pesan commit deskriptif"
git push origin <nama-branch-anda>
```

---

## 📜 BUKU RITUAL: Standar Operasi ESP32 & Modbus

Dokumen ini adalah SOP wajib setiap kali Anda atau tim ingin menyentuh ESP32 dan Modbus.

### ⚡ Ritual 1: Keselamatan Gardu Listrik (High Voltage!)
1. **DILARANG KERAS** menyentuh pin hijau (Ua, Ub, Uc, Un) pada KWH Meter saat steker terhubung ke listrik 220V/380V.
2. Pastikan baut terminal kabel kencang dan tidak ada serabut tembaga yang keluar untuk mencegah korsleting berujung ledakan.

### 💻 Ritual 2: Kompilasi & Upload Firmware
1. Buka VSCode, pastikan ekstensi **PlatformIO** sudah aktif.
2. Klik tombol centang (`✓`) di *status bar* bawah untuk melakukan *Build*.
3. Hubungkan ESP32 ke laptop. Tahan tombol **BOOT** fisik pada ESP32 jika menolak upload, lalu tekan tanda panah (`→`) untuk melakukan *Upload*.

### 🔍 Ritual 3: Debugging Data (Serial Monitor)
1. Setelah upload berhasil, klik ikon steker (`🔌`) di status bar VSCode untuk membuka Serial Monitor.
2. Pastikan baudrate diatur ke `115200` (atau sesuai `platformio.ini`).

---

## 📊 Whiteboard Progress Tracker (The Good, The Bad, The Ugly)

### GAPIN Project Status
- **The Good**: Webapp Frontend sudah berhasil direfaktor dan dimodularisasi (UI komponen dipisah rapi di `src/components`). Komponen hardware dasar seperti KWH meter industri, modul MAX485, dan ESP32 sudah tersedia di tangan.
- **The Bad**: Simulasi beban saat ini baru bisa dilakukan untuk fasa R saja (S dan T belum disimulasikan). Modul tambahan penting seperti RTC, 3x sensor suhu infrared, dan modul GSM 4G LTE masih dalam status pre-order/transit.
- **The Ugly**: Definisi alur data untuk Machine Learning (apa yang akan diproses dan ditampilkan di Webapp) masih belum spesifik dan membutuhkan perancangan arsitektur AI lebih lanjut.
