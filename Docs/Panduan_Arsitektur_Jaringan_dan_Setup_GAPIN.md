# 🌐 Panduan Komprehensif Arsitektur Jaringan & Setup Sistem GAPIN

## Sistem Telemetri Gardu Distribusi Berbasis IoT 4G LTE, Edge Server Mini PC, & Web Dashboard

> **Proyek:** GAPIN (Gardu Pintar Integrasi Telemetri) — PT PLN (Persero) UP3 Mojokerto  
> **Klasifikasi:** Dokumen Arsitektur & Operasional Lapangan (SOP Master)  
> **Versi Dokumen:** 1.0 (Final Architecture Blueprint)  
> **Status:** Terverifikasi Meja Uji (Bench-Tested & Hardware-Validated)

---

## 📑 DAFTAR ISI

1. [Prinsip Dasar & Keamanan Jaringan PLN (Zero Open Port)](#1-prinsip-dasar--keamanan-jaringan-pln-zero-open-port)
2. [Blueprint Topologi Jaringan & Aliran Data End-to-End](#2-blueprint-topologi-jaringan--aliran-data-end-to-end)
3. [Daftar Kebutuhan & Persiapan (3 Sisi Sistem)](#3-daftar-kebutuhan--persiapan-3-sisi-sistem)
   - [A. Sisi Lapangan (ESP32 + Modem 4G LTE)](#a-sisi-lapangan-esp32--modem-4g-lte)
   - [B. Sisi Edge Server PLN (Mini PC Geekom Ryzen 9)](#b-sisi-edge-server-pln-mini-pc-geekom-ryzen-9)
   - [C. Sisi Pengembang (Laptop Pribadi Konfigurasi)](#c-sisi-pengembang-laptop-pribadi-konfigurasi)
4. [Langkah Konfigurasi Mini PC Geekom (Windows 11 Headless)](#4-langkah-konfigurasi-mini-pc-geekom-windows-11-headless)
5. [Langkah Konfigurasi Database & Backend Service (Alfiola Stack)](#5-langkah-konfigurasi-database--backend-service-alfiola-stack)
6. [Langkah Konfigurasi Firmware ESP32 (Pascol Stack)](#6-langkah-konfigurasi-firmware-esp32-pascol-stack)
7. [Langkah Menjalankan WebApp Dashboard & Google Drive Backup](#7-langkah-menjalankan-webapp-dashboard--google-drive-backup)
8. [Matriks Port, Protokol, & Keamanan Data](#8-matriks-port-protokol--keamanan-data)
9. [Troubleshooting & Playbook Lapangan](#9-troubleshooting--playbook-lapangan)

---

## 🛡️ 1. Prinsip Dasar & Keamanan Jaringan PLN (Zero Open Port)

Salah satu tantangan terbesar mengintegrasikan perangkat IoT ke jaringan PLN adalah **kebijakan keamanan siber (cybersecurity audit)**. Jaringan kantor/gardu PLN dilindungi oleh firewall ketat yang memblokir semua koneksi masuk (_inbound traffic_).

### Mengapa Menggunakan Pola Ini?

1. **Dilarang Keras Reverse Tunneling (ngrok/FRP ke port lokal):** Membuka port masuk ke Mini PC dari internet luar akan dideteksi sebagai _backdoor_ tidak resmi oleh tim IT Security PLN.
2. **Koneksi Murni Keluar (Outbound Egress Only):**
   - Modem 4G ESP32 hanya **mengirim data keluar** ke broker internet lewat BTS Telkomsel.
   - Mini PC di kantor PLN hanya **menarik data keluar** (_subscribing_) dari broker internet.
   - Kedua perangkat **TIDAK PERNAH menerima koneksi masuk langsung dari internet publik**.
3. **SIM Publik Telkomsel via CGNAT:** Kartu Telkomsel prabayar mendapatkan IP privat operator (100.x.x.x) yang secara otomatis menolak koneksi asing dari luar. Ini justru membuat ESP32 kebal serangan port-scanning.
4. **Tailscale Mesh VPN untuk Developer:** Akses remote dari laptop pengembang ke Mini PC menggunakan enkripsi WireGuard point-to-point (Tailscale). Tidak butuh IP publik statis, tidak butuh buka port router PLN.

---

## 🗺️ 2. Blueprint Topologi Jaringan & Aliran Data End-to-End

```text
==============================================================================================
                                  ARSITEKTUR LENGKAP SISTEM GAPIN
==============================================================================================

   [ GARDU DISTRIBUSI PLN ]                                    [ CLOUD INTERNET ]
  ┌─────────────────────────┐                                 ┌───────────────────────┐
  │ KWH Meter Fort FCN3000  │                                 │   MQTT BROKER CLOUD   │
  │ (Tegangan & Arus 3-Ph)  │                                 │                       │
  └───────────┬─────────────┘                                 │  Staging:             │
              │ Modbus RS485                                  │  broker.emqx.io:1883  │
              ▼                                               │                       │
  ┌─────────────────────────┐                                 │  Production:          │
  │ ESP32-WROOM-32E (Master)│                                 │  HiveMQ MQTTS:8883    │
  │ + 3x Suhu IR (MLX90614) │                                 └───────────▲───────────┘
  │ + Jam RTC DS3231        │                                             │
  └───────────┬─────────────┘                                             │
              │ UART (AT Commands)                                        │ Outbound Data
              ▼                                                           │ (MQTTS Port 8883)
  ┌─────────────────────────┐                                             │
  │ SIMCom A7670C (4G LTE)  │ ──(Telkomsel Prabayar 3GB - BTS 4G)─────────┘
  │ Daya: SMPS 5V 3A        │
  └─────────────────────────┘

──────────────────────────────────────────────────────────────────────────────────────────────

   [ KANTOR PLN / RUANG SERVER ]                               [ JALUR REMOTE PENGEMBANG ]
  ┌────────────────────────────────────────────────────────┐
  │ GEEKOM MINI PC (Windows 11 Pro - Edge Server)          │
  │ Spek: AMD Ryzen 9, 32 GB DDR5, SSD 2 TB                │
  │                                                        │
  │  ┌──────────────────────────────────────────────────┐  │  Outbound Subscribe
  │  │ Ingestion Service (Code/backend/mqttCollector.js)│◄─┼──(Tarik Data dari Broker)
  │  │ - Mem-parse JSON: vr,vs,vt, ir,is,it, tr,ts,tt   │  │
  │  └──────────────────────────┬───────────────────────┘  │
  │                             │ Simpan ke DB             │
  │                             ▼                          │
  │  ┌──────────────────────────────────────────────────┐  │
  │  │ Dual Database Engine (PostgreSQL 16 / SQLite)    │  │
  │  │ - Tabel: gardu_telemetry (Time-Series Data)      │  │
  │  │ - Port Internal: 5432 (Hanya dengar di localhost)│  │
  │  └──────────────────────────┬───────────────────────┘  │
  │                             │ Query Histori Data       │
  │                             ▼                          │
  │  ┌──────────────────────────────────────────────────┐  │
  │  │ REST API Server (Code/backend/server.js)         │  │
  │  │ - Port HTTP: 5000                                │  │
  │  │ - Modul Sync: Google Drive Backup (gdriveSync.js)│──┼──► [ Google Drive PLN Cloud ]
  │  └──────────────────────────┬───────────────────────┘  │
  │                             │ Sajikan Dashboard        │
  │                             ▼                          │
  │  ┌──────────────────────────────────────────────────┐  │
  │  │ Next.js WebApp Dashboard (Code/webapp/)          │  │
  │  │ - Port Web: 3000                                 │  │
  │  └──────────────────────────────────────────────────┘  │
  │                             ▲                          │
  │  ┌──────────────────────────┴───────────────────────┐  │
  │  │ Tailscale VPN Agent (Windows 11 Service)         │  │
  │  │ IP Privat: 100.x.y.z                             │  │
  │  └──────────────────────────▲───────────────────────┘  │
  └─────────────────────────────┼──────────────────────────┘
                                │
                                │ Terenkripsi WireGuard Mesh
                                │ (Tanpa Port Forwarding)
                                ▼
  ┌────────────────────────────────────────────────────────┐
  │ LAPTOP PRIBADI PENGEMBANG (Di Mana Saja)               │
  │ - Remote Desktop Connection (mstsc) ke 100.x.y.z       │
  │ - Browser Akses WebApp: http://100.x.y.z:3000          │
  │ - DBeaver Database GUI: Connect ke 100.x.y.z:5432      │
  │ - VS Code / PlatformIO untuk flashing ESP32            │
  └────────────────────────────────────────────────────────┘
```

---

## 🧰 3. Daftar Kebutuhan & Persiapan (3 Sisi Sistem)

### A. Sisi Lapangan (ESP32 + Modem 4G LTE)

| Komponen             | Spesifikasi / Tipe             | Fungsi                                                       | Status Verifikasi        |
| -------------------- | ------------------------------ | ------------------------------------------------------------ | ------------------------ |
| **Mikrokontroler**   | ESP32-WROOM-32E (38-Pin)       | Master Controller, polling I2C & Modbus                      | Siap & Terprogram ✅     |
| **Modem 4G LTE**     | SIMCom A7670C Breakout         | Modul seluler transmisi MQTT via UART                        | CSQ 31/31 (-51 dBm) ✅   |
| **Kartu SIM**        | Telkomsel SimPATI 3GB Prabayar | Kuota internet publik, APN `internet`                        | Aktif & Teruji ✅        |
| **Catu Daya Utama**  | SMPS Industri 5V 3A (15W)      | Pasokan arus 2A peak pemancar 4G                             | Bebas Brownout / 26°C ✅ |
| **Filter Kapasitor** | Elco 100µF 16V + Mylar 100nF   | Tandon daya penyerap noise switching                         | Terpasang di rel 5V ✅   |
| **Sensor Suhu IR**   | 3x Adafruit MLX90614           | Deteksi non-kontak busbar R (`0x5A`), S (`0x5B`), T (`0x5C`) | Terkalibrasi ✅          |
| **Jam Presisi**      | RTC DS3231 I2C (`0x68`)        | Penjaga waktu presisi saat jaringan mati                     | Terdeteksi I2C ✅        |
| **Modbus Interface** | Modul MAX485 XY-017            | Konversi sinyal TTL ESP32 ke RS485                           | Modbus ID 1 Ready ✅     |
| **KWH Meter**        | Fort FCN3000 (3-Fasa)          | Alat ukur tegangan (Ua, Ub, Uc) & arus (Ia, Ib, Ic)          | Standby Meja Uji ✅      |

---

### B. Sisi Edge Server PLN (Mini PC Geekom Ryzen 9)

| Komponen             | Spesifikasi / Detail                         | Peran dalam Sistem                                    |
| -------------------- | -------------------------------------------- | ----------------------------------------------------- |
| **Hardware**         | Geekom A7 Mini PC                            | Edge Server mandiri di ruangan kontrol PLN            |
| **Processor**        | AMD Ryzen 9 7940HS (8 Core, 16 Thread)       | Eksekusi backend, database, dan AI ML inference       |
| **Memory & Storage** | 32 GB DDR5 RAM, 2 TB NVMe SSD                | Penyimpanan log time-series hingga puluhan tahun      |
| **Sistem Operasi**   | Windows 11 Pro 64-bit                        | Menjalankan service background & RDP native           |
| **Aplikasi Server**  | Node.js v20+, Docker Desktop / PostgreSQL 16 | Runtime backend service Alfiola & database engine     |
| **Aplikasi Remote**  | Tailscale for Windows, Remote Desktop (RDP)  | Jalur masuk pengembang tanpa mengutak-atik router PLN |

---

### C. Sisi Pengembang (Laptop Pribadi Konfigurasi)

| Tool / Software               | Fungsi                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------- |
| **VS Code + PlatformIO**      | Menulis, meng-compile, dan meng-upload kode firmware ESP32 via kabel USB.    |
| **Tailscale Client**          | Menyambungkan laptop ke jaringan mesh privat Mini PC Geekom.                 |
| **Remote Desktop (`mstsc`)**  | Mengendalikan layar Windows 11 Mini PC seolah berada di depannya.            |
| **MQTTX / MQTT Client**       | Alat inspeksi payload langsung dari cloud broker untuk debugging cepat.      |
| **DBeaver Community**         | GUI visual untuk melihat isi tabel PostgreSQL di Mini PC tanpa command line. |
| **Web Browser (Chrome/Edge)** | Membuka dashboard Next.js (`localhost:3000` atau `http://100.x.y.z:3000`).   |

---

## 🖥️ 4. Langkah Konfigurasi Mini PC Geekom (Windows 11 Headless)

Mini PC Geekom akan ditinggal di kantor PLN tanpa monitor, mouse, atau keyboard (_headless server_). Lakukan 4 konfigurasi awal ini:

### 4.1 Setel BIOS Auto Power-On (Krusial saat Mati Lampu!)

Jika listrik kantor PLN padam lalu menyala kembali, Mini PC harus hidup sendiri tanpa dipencet tombol powernya:

1. Nyalakan Mini PC Geekom sambil menekan tombol **`F2`** atau **`Delete`** berulang kali untuk masuk ke menu BIOS.
2. Masuk ke tab **`Advanced`** atau **`Chipset`** $\rightarrow$ pilih **`Power Management Configuration`**.
3. Cari opsi **`Restore on AC/Power Loss`** (atau `State After G3`).
4. Ubah nilainya dari `Power Off` menjadi **`Power On`** (atau `Last State`).
5. Tekan **`F10`** $\rightarrow$ pilih **Save and Exit**.

### 4.2 Matikan Fitur Sleep & Hibernate Windows 11

Server tidak boleh tertidur di malam hari:

1. Buka **Settings $\rightarrow$ System $\rightarrow$ Power & battery**.
2. Pada bagian **Screen and sleep**, ubah opsi:
   - _When plugged in, turn off my screen after:_ `Never` (atau 10 menit).
   - _When plugged in, put my device to sleep after:_ **`Never`** (Wajib Never!).

### 4.3 Aktifkan Remote Desktop Bawaan Windows

1. Buka **Settings $\rightarrow$ System $\rightarrow$ Remote Desktop**.
2. Geser tombol toggle **Remote Desktop** ke posisi **`On`** $\rightarrow$ klik **Confirm**.

### 4.4 Pasang Tailscale di Mini PC & Laptop

1. Unduh dan install **Tailscale** di Mini PC dari [tailscale.com/download](https://tailscale.com/download).
2. Login menggunakan akun Gmail / Microsoft kamu.
3. Unduh dan pasang juga Tailscale di **Laptop pribadimu**, lalu login menggunakan **akun yang sama**.
4. Buka aplikasi Tailscale di Mini PC, lihat IP yang diberikan (contoh: **`100.85.120.45`**).
5. **Uji Remote dari Laptop:**
   - Di laptop pribadimu, tekan tombol `Windows + R`, ketik **`mstsc`**, lalu tekan Enter.
   - Masukkan IP Tailscale Mini PC (`100.85.120.45`).
   - Masukkan username dan password Windows Mini PC kamu.
   - Layar desktop Geekom akan terbuka di laptopmu! Sekarang Mini PC sudah bisa dicabut kabel monitornya.

---

## 🗄️ 5. Langkah Konfigurasi Database & Backend Service (Alfiola Stack)

Semua script ini sudah berada di folder [`Code/backend/`](file:///d:/Hooh_Lah/PLN/Gapin/Code/backend) hasil pull dari Alfiola.

### 5.1 Opsi Database: SQLite (Instan) vs PostgreSQL (Produksi)

Sistem Alfiola dirancang **Dual Engine** di file `db.js`:

- **Mode SQLite (Development):** Tidak perlu install database apapun! Script otomatis membuat file `gapin_telemetry.db`.
- **Mode PostgreSQL (Produksi PLN):** Jika ingin menyimpan data skala industri:
  1. Install PostgreSQL 16 di Mini PC (atau via Docker Desktop).
  2. Buat database bernama `gapin_db` dengan user `postgres` dan password pilihanmu.
  3. Buat file `.env` di dalam folder `Code/backend/`:
     ```env
     PORT=5000
     USE_POSTGRES=true
     POSTGRES_HOST=localhost
     POSTGRES_PORT=5432
     POSTGRES_USER=postgres
     POSTGRES_PASSWORD=password_kamu
     POSTGRES_DB=gapin_db
     MQTT_BROKER=mqtt://broker.emqx.io:1883
     MQTT_TOPIC=gapin/gardu/+/telemetry
     ```

### 5.2 Install Dependency & Jalankan Backend di Mini PC

Buka PowerShell / Terminal di Mini PC (bisa via remote RDP):

```powershell
cd d:\Hooh_Lah\PLN\Gapin\Code\backend
npm install
node server.js
```

Output yang akan muncul di terminal:

```text
🔌 Connecting MQTT Collector to mqtt://broker.emqx.io:1883...
🌐 MQTT Collector Online! Subscribing to topic: gapin/gardu/+/telemetry
🚀 GAPIN Telemetry Backend Server running on port 5000
💾 Database Engine Active: PostgreSQL (gardu_telemetry table verified)
```

Setiap kali ESP32 mengirim data via 4G Telkomsel, backend ini langsung otomatis menyimpan baris data baru ke database!

---

## 📡 6. Langkah Konfigurasi Firmware ESP32 (Pascol Stack)

Firmware di file [`Code/Firmware/src/main.cpp`](file:///d:/Hooh_Lah/PLN/Gapin/Code/Firmware/src/main.cpp) sudah diuji dan berhasil memancarkan data live.

### Ringkasan Konfigurasi Aktif di Firmware:

- **APN:** `"internet"` (Telkomsel Prabayar).
- **Baudrate Serial:** `115200` (Modem A7670C) dan `9600` (Modbus RS485).
- **Pinout Modem:** RX1 $\rightarrow$ `GPIO 14`, TX1 $\rightarrow$ `GPIO 27`, PWK $\rightarrow$ `GPIO 12`.
- **Topik Publikasi:** `gapin/gardu/G01/telemetry`.
- **Siklus Kirim:** Setiap 5000 ms (5 detik).

### Menguji Ulang / Re-Flash ESP32:

1. Pastikan Power Supply SMPS 5V 3A sudah menyala.
2. Colokkan kabel USB dari ESP32 ke Laptop.
3. Di VS Code PlatformIO, klik tombol **Upload**.
   _(Jika muncul `Connecting......`, tekan tombol **BOOT** pada ESP32 selama 2 detik lalu lepas)._
4. Buka Serial Monitor (`115200` baud), amati respon:
   ```text
   [MODEM] ✅ Kartu SIM Telkomsel Terdeteksi (READY)
   📶 MODEM 4G   : APN: internet | CSQ: 31/31 (-51 dBm) | IP: 10.174.124.61
   [MQTT] 🎉 BERHASIL TERHUBUNG KE BROKER: tcp://broker.emqx.io:1883 !
   +CMQTTPUB: 0,0  -> SUKSES PUBLISH!
   ```

---

## 💻 7. Langkah Menjalankan WebApp Dashboard & Google Drive Backup

Dashboard WebApp berada di folder [`Code/webapp/`](file:///d:/Hooh_Lah/PLN/Gapin/Code/webapp).

### 7.1 Menjalankan Dashboard WebApp

Buka terminal baru di Mini PC (atau laptopmu):

```powershell
cd d:\Hooh_Lah\PLN\Gapin\Code\webapp
npm run dev
```

Buka browser dan akses: **`http://localhost:3000`** (atau `http://100.x.y.z:3000` dari laptop via Tailscale).

- Banner status otomatis menyala hijau: **`LIVE MQTT CONNECTED`**.
- Nilai suhu busbar R, S, T dan grafik tegangan akan berdetak real-time setiap 5 detik mengikuti data fisik dari ESP32!

### 7.2 Mengaktifkan Google Drive Backup (Fitur Alfiola)

1. Di navbar atas WebApp, klik tombol **"Hubungkan GDrive PLN"**.
2. Halaman browser akan mengarahkan ke halaman login Google OAuth2 (`http://localhost:5000/api/auth/google/login`).
3. Login menggunakan akun Google PLN / Tim Magang dan izinkan akses Google Drive.
4. Token akan tersimpan otomatis di `Code/backend/data/gdrive_tokens.json`.
5. Tombol di navbar akan otomatis berubah warna menjadi hijau: **`GDRIVE BACKUP: ACTIVE ✅`**.
6. Setiap interval waktu yang ditentukan, backend akan mengekspor snapshot database telemetri ke Google Drive PLN dalam format JSON/CSV.

---

## 📊 8. Matriks Port, Protokol, & Keamanan Data

| Port      | Protokol       | Arah Aliran                    | Titik Asal $\rightarrow$ Titik Tujuan           | Fungsi / Keterangan Keamanan                          |
| --------- | -------------- | ------------------------------ | ----------------------------------------------- | ----------------------------------------------------- |
| **1883**  | TCP MQTT       | Outbound $\rightarrow$ Inbound | ESP32 & Mini PC $\rightarrow$ `broker.emqx.io`  | Port MQTT Staging (uji coba meja kerja).              |
| **8883**  | TLS MQTTS      | Outbound $\rightarrow$ Inbound | ESP32 & Mini PC $\rightarrow$ HiveMQ Cloud      | Port MQTT Produksi terenkripsi sertifikat SSL/TLS.    |
| **5432**  | TCP PostgreSQL | Internal Lokal                 | Backend Server $\rightarrow$ PostgreSQL DB      | Terikat di `localhost` (tertutup total dari LAN PLN). |
| **5000**  | HTTP REST      | Internal / Mesh                | WebApp Next.js $\rightarrow$ Backend API Server | Endpoint data histori telemetri & Google Drive auth.  |
| **3000**  | HTTP Web       | Internal / Mesh                | Browser Pengguna $\rightarrow$ Next.js WebApp   | Antarmuka visual dashboard pemantauan gardu.          |
| **3389**  | RDP Windows    | Mesh Privat                    | Laptop Developer $\rightarrow$ Mini PC Geekom   | Akses desktop remote (hanya lewat jalur Tailscale).   |
| **41641** | UDP WireGuard  | Outbound P2P                   | Mini PC & Laptop $\rightarrow$ Tailscale Relay  | Terowongan terenkripsi antar-device tanpa open port.  |

---

## 🔧 9. Troubleshooting & Playbook Lapangan

### Kasus 1: ESP32 Terasa Panas atau Berulang Kali Restart (`Brownout`)

- **Penyebab:** Daya 5V diambil murni dari port USB laptop saat modem A7670C menyalakan pemancar 4G (arus menyedot 1.5A–2A melewati dioda ESP32).
- **Solusi:** Cabut kabel USB laptop. Pastikan kabel V+ dan V- dari **Power Supply SMPS 5V 3A** sudah terpasang kencang di Rel Breadboard. Nyalakan PSU 5V terlebih dahulu, baru colokkan kabel USB ke laptop.

### Kasus 2: Modem Membalas `ERROR` pada Perintah `AT+NETOPEN`

- **Penyebab:** APN belum diset, atau socket data sebelumnya belum tertutup sempurna.
- **Solusi:** Di Serial Monitor, ketik `AT+NETCLOSE` lalu tekan Enter. Kemudian ketik `AT+CGDCONT=1,"IP","internet"` lalu `AT+NETOPEN`.

### Kasus 3: Nilai Sinyal Seluler `CSQ: 0/31` (-113 dBm)

- **Penyebab:** Antena 4G belum terpasang kencang pada konektor IPEX/SMA modem, atau kartu SIM belum teregistrasi NIK/KK.
- **Solusi:** Kencangkan baut antena 4G. Pastikan kartu SIM sudah diuji browsing di HP sebelumnya.

### Kasus 4: Remote Desktop (`mstsc`) Tidak Bisa Terhubung ke Mini PC

- **Penyebab:** Aplikasi Tailscale di Mini PC terputus, atau fitur Remote Desktop di Windows 11 belum diaktifkan.
- **Solusi:** Cek di dashboard web Tailscale ([login.tailscale.com/admin/machines](https://login.tailscale.com/admin/machines)), pastikan status mesin Mini PC bertanda titik hijau (_Connected_). Pastikan akun yang login di laptop dan Mini PC sama persis.

### Kasus 5: Sensor Suhu Fasa S (`0x5B`) Tidak Terdeteksi di Serial Monitor

- **Penyebab:** Kabel jumper I2C kendor di kolom 30 (SCL) atau kolom 31 (SDA) breadboard.
- **Solusi:** Goyang pelan kabel jumper sensor fasa S pada breadboard, tekan tombol RST pada ESP32 untuk memindai ulang bus I2C hingga muncul status `READY ✅`.
