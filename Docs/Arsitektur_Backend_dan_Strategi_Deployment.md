# ⚡ Arsitektur Backend & Strategi Deployment GAPIN PLN UP3 Mojokerto

> **Proyek:** GAPIN (Gardu Pintar Integrasi Telemetri)  
> **Klasifikasi:** Dokumen Arsitektur Teknis, Analisis Broker MQTT, & Panduan Deployment Server  
> **Tanggal:** 16 September 2026  
> **Penulis:** Tim Pengembang GAPIN (Pascol & Antigravity)  
> **Status:** Disetujui untuk Tahap Integrasi Meja Uji & Persiapan Mini PC  

---

## 📑 DAFTAR ISI
1. [Prinsip Desain & 3 Pilar Utama Backend](#1-prinsip-desain--3-pilar-utama-backend)
2. [Analisis Mendalam MQTT Broker: Opsi 1 vs Opsi 3](#2-analisis-mendalam-mqtt-broker-opsi-1-vs-opsi-3)
   - [A. Mengapa Memakai Publik Dulu Masuk Akal di Meja Uji?](#a-mengapa-memakai-publik-dulu-masuk-akal-di-meja-uji)
   - [B. Bahaya Nyata Broker Publik di Lapangan (Fakta Keamanan)](#b-bahaya-nyata-broker-publik-di-lapangan-fakta-keamanan)
   - [C. Mitos "Ribet Setup Password di Banyak Gardu"](#c-mitos-ribet-setup-password-di-banyak-gardu)
3. [Perbandingan Head-to-Head: EMQX Serverless Cloud vs HiveMQ Cloud](#3-perbandingan-head-to-head-emqx-serverless-cloud-vs-hivemq-cloud)
4. [Strategi Roadmap Bertahap (The 3-Phase Execution Plan)](#4-strategi-roadmap-bertahap-the-3-phase-execution-plan)
5. [Cetak Biru Deployment Edge Server Mini PC Geekom](#5-cetak-biru-deployment-edge-server-mini-pc-geekom)
6. [Daftar Endpoint REST API & Struktur Database](#6-daftar-endpoint-rest-api--struktur-database)

---

## 🏗️ 1. Prinsip Desain & 3 Pilar Utama Backend

Backend GAPIN (`Code/backend`) dirancang dengan arsitektur **Decoupled Edge Gateway & Time-Series Engine**. Backend ini bertugas sebagai daemon yang hidup **24/7 non-stop**, mendengarkan aliran telemetri seluler 4G LTE dari gardu, memvalidasi muatan data, menyimpan secara persisten ke database, dan melayani visualisasi pada WebApp.

```
                    ┌─────────────────────────────────────────┐
                    │      GARDU DISTRIBUSI (LAPANGAN)        │
                    │  ESP32-WROOM-32E + Modem 4G A7670C     │
                    └────────────────────┬────────────────────┘
                                         │ 4G LTE (MQTT)
                                         ▼
                    ┌─────────────────────────────────────────┐
                    │            MQTT BROKER CLOUD            │
                    │  Staging: broker.emqx.io (Publik)       │
                    │  Prod:    EMQX Serverless (Auth Privat) │
                    └────────────────────┬────────────────────┘
                                         │ Subscribe 24/7 (QoS 0/1)
                                         ▼
  ┌────────────────────────────────────────────────────────────────────────┐
  │                 EDGE SERVER MINI PC GEEKOM (KANTOR PLN)                │
  │                                                                        │
  │  ┌─────────────────────────┐         ┌──────────────────────────────┐  │
  │  │   MQTT Collector        │         │   Dual Database Engine       │  │
  │  │   (mqttCollector.js)    ├────────►│   - SQLite (Dev/Staging)     │  │
  │  │   - JSON Payload Parser │         │   - PostgreSQL / TimescaleDB │  │
  │  └─────────────────────────┘         └──────────────┬───────────────┘  │
  │                                                     │                  │
  │  ┌─────────────────────────┐                        │ Query Time-Series│
  │  │   Google Drive Backup   │◄───────────────────────┤                  │
  │  │   (gdriveSync.js)       │                        ▼                  │
  │  │   - Auto Snapshot JSON  │         ┌──────────────────────────────┐  │
  │  └────────────┬────────────┘         │   REST API Express Server    │  │
  │               │                      │   (server.js - Port 5000)    │  │
  │               ▼                      └──────────────┬───────────────┘  │
  │    [ Google Drive PLN ]                             │ HTTP JSON / CORS │
  │    (Folder 1lr9HOt5...)                             ▼                  │
  │                                      ┌──────────────────────────────┐  │
  │                                      │   Next.js 16 WebApp Dashboard│  │
  │                                      │   (Code/webapp/ - Port 3000) │  │
  │                                      └──────────────────────────────┘  │
  └────────────────────────────────────────────────────────────────────────┘
```

---

## 🔍 2. Analisis Mendalam MQTT Broker: Opsi 1 vs Opsi 3

### A. Mengapa Memakai Publik Dulu Masuk Akal di Meja Uji?
Insting Mas Pascol untuk menggunakan broker publik (`broker.emqx.io:1883`) terlebih dahulu selama tahap meja uji memiliki dasar pertimbangan praktis yang **sangat kuat**:
1. **Mengurangi Variabel Kegagalan (Isolasi Masalah):**
   Di meja uji saat ini, kita sedang menguji integrasi fisik multi-komponen: Modbus KWH Meter, sensor suhu MLX90614 Fasa S yang perlu swap test, dan AT command modem A7670C.
   Jika di tahap ini kita langsung memasang broker privat dengan SSL/TLS certs dan autentikasi token, saat data gagal masuk kita akan bingung: *apakah hardware yang rusak, kabel jumper kendur, modem gagal connect, atau sertifikat SSL ditolak?*
2. **Kecepatan Validasi Pipeline:**
   Dengan broker publik, data dari ESP32 langsung bisa dicek di MQTTX client, backend `mqttCollector.js`, dan WebApp tanpa perlu mengurus manajemen user cloud.

### B. Bahaya Nyata Broker Publik di Lapangan (Fakta Keamanan)
Meskipun nyaman untuk meja uji, broker publik **DILARANG KERAS** untuk deployment operasional gardu nyata:
1. **Topik Terbuka untuk Seluruh Dunia (*Data Snooping*):**
   Topik `gapin/gardu/+/telemetry` di `broker.emqx.io` dapat dibaca oleh ribuan pengguna internet di seluruh dunia. Data beban daya PLN, suhu kabel, dan tegangan jaringan menjadi konsumsi publik.
2. **Kerentanan Injeksi Perintah Palsu (*Downlink Hijacking*):**
   Jika kita membuka fitur remote control (misal: restart modem, kalibrasi sensor, tripping simulasi), pihak luar yang iseng bisa mengirim payload berbahaya ke topik downlink dan merusak sistem ESP32.
3. **Ketiadaan Jaminan Ketersediaan (Zero SLA & Rate Limit):**
   Broker gratis publik sewaktu-waktu merestart servernya atau memblokir IP BTS Telkomsel jika traffic dianggap terlalu sering (*burst limit*).

### C. Mitos "Ribet Setup Password di Banyak Gardu"
> **Kekhawatiran:** *"Apakah kalau kita buatkan cluster privat dengan username & password, nanti saat diaplikasikan ke banyak gardu (10, 50, 100 gardu) jadi sangat ribet?"*

**FAKTA TEKNIS: SAMA SEKALI TIDAK RIBET.**  
Dalam arsitektur IoT industri standar:
1. **Bukan 1 Akun Per Gardu:** Kita **TIDAK PERLU** membuat 100 username dan password yang berbeda untuk 100 gardu.
2. **Pola Global Device Credential:**
   - Cukup buat **1 kredensial perangkat global** di cluster broker:  
     - `Username: pln_gardu_node`  
     - `Password: GapinSecure2026!`
   - Seluruh 100 unit ESP32 menggunakan kredensial yang sama persis untuk mengautentikasi koneksi modem ke broker.
   - Pembedaan data antar gardu dilakukan melalui **Topik MQTT**, bukan melalui akun:
     - Gardu 1: publish ke `gapin/gardu/G01/telemetry`
     - Gardu 2: publish ke `gapin/gardu/G02/telemetry`
     - Gardu 10: publish ke `gapin/gardu/G10/telemetry`
3. **Backend Hanya Butuh 1 Akun Kolektor:**
   - `Username: pln_backend_collector`  
   - Backend subscribe ke wildcard `gapin/gardu/+/telemetry` sehingga otomatis menerima data dari seluruh gardu yang aktif.

---

## ⚖️ 3. Perbandingan Head-to-Head: EMQX Serverless Cloud vs HiveMQ Cloud

| Aspek Penilaian | **EMQX Cloud (Serverless)** | **HiveMQ Cloud (Free Tier)** | Rekomendasi & Catatan Teknis |
| :--- | :--- | :--- | :--- |
| **Kapasitas Perangkat Gratis** | **Hingga 1.000 Perangkat** (*concurrent connections*) | Terbatas **100 Perangkat** | **EMQX Menang Mutlak**. Cukup untuk seluruh gardu di UP3 Mojokerto. |
| **Batas Transfer Data Bulanan** | 10 GB per bulan (Gratis) | 10 GB per bulan (Gratis) | **Seri**. Payload GAPIN untuk 10 gardu hanya $\approx 150\text{ MB}$/bulan. |
| **Dukungan Protokol Port** | Mendukung **TCP Biasa (1883)** dengan User/Pass, **MQTTS (8883)**, dan **WSS (8084)** | **HANYA Port 8883 (MQTTS/TLS)** dan WSS (8884). Port 1883 DIBLOKIR. | 🚨 **EMQX JAUH LEBIH UNGGUL UNTUK MODEM 4G!** |
| **Kompatibilitas Modem A7670C** | **Sangat Mudah & Ringan**. Modem A7670C cukup kirim AT command standar `AT+CMQNEW` dan `AT+CMQCON` dengan port 1883 + Username/Password. | **Sulit & Rawan Crash**. Karena wajib TLS/SSL, firmware A7670C harus diisi file sertifikat CA Root via `AT+CCERTDOWN`. Jika sertifikat kadaluarsa, modem berhenti kirim data. | **EMQX Menang Telak** untuk ESP32 + SIMCom A7670C. |
| **Fitur Rule Engine & Webhook** | Tersedia langsung di dashboard web (bisa auto-forward ke database). | Minimalis pada tier gratis. | **EMQX Unggul**. |
| **Koneksi Web Dashboard (Next.js)** | Mendukung WebSocket Secure (WSS) dengan latensi sangat rendah. | Mendukung WSS. | **Seri**. |

> 📌 **Rekomendasi Mutlak:**  
> Untuk proyek GAPIN, **EMQX Cloud Serverless** adalah pilihan terbaik karena mengizinkan koneksi port 1883 dengan autentikasi Username & Password tanpa memaksa modem A7670C melakukan kalkulasi kriptografi TLS/SSL yang membebani mikrokontroler.

---

## 🗺️ 4. Strategi Roadmap Bertahap (The 3-Phase Execution Plan)

Mengakomodasi kebutuhan kestabilan pengujian meja uji dan keamanan produksi, berikut peta jalan 3 fase:

```mermaid
timeline
    title Roadmap Eksekusi Backend GAPIN
    section Fase 1 (Saat Ini)
      Meja Uji & Pipeline Lokal : Broker Publik broker.emqx.io
                                : Validasi JSON Payload Short Keys
                                : Penyimpanan ke SQLite time-series
                                : Hubungkan Grafik WebApp ke /api/history
    section Fase 2 (Migrasi Cepat)
      Amankan Pipa Data         : Buat Cluster EMQX Cloud Serverless
                                : Pasang Username & Password Global
                                : Update .env backend & config firmware
                                : Uji Enkripsi WSS di WebApp
    section Fase 3 (Deployment)
      Edge Server Mini PC       : Pasang di Mini PC Geekom Kantor PLN
                                : Aktifkan PostgreSQL & TimescaleDB
                                : Pasang PM2 / Windows Service 24/7
                                : Integrasi Tailscale Zero Open Port
```

### Rincian Pekerjaan Fase 1 (Sedang Berjalan):
1. Menjaga ESP32 meja uji tetap publish ke `gapin/gardu/G01/telemetry` di `broker.emqx.io`.
2. Menyempurnakan parser di `mqttCollector.js` agar menyimpan data nyata sensor fasa R, S, T, tegangan, arus, dan suhu ke SQLite `gapin_telemetry.db`.
3. Mengubah modul grafik di `Code/webapp` agar menarik data dari `http://localhost:5000/api/telemetry/history?gardu=G01&limit=50` alih-alih data acak palsu (*mock generator*).

---

## 🖥️ 5. Cetak Biru Deployment Edge Server Mini PC Geekom

### A. Kesiapan Perangkat Keras Mini PC
- **Model:** Geekom Mini PC (AMD Ryzen 9, RAM 32 GB DDR5, SSD NVMe 2 TB).
- **OS:** Windows 11 Pro (Headless / Standalone Edge Server).
- **Penempatan:** Ruang Server / Panel Kontrol UP3 PLN Mojokerto.

### B. Konfigurasi BIOS: Auto Power-On Pasca Padam Listrik
Agar server menyala sendiri begitu listrik gardu/kantor kembali aktif tanpa bantuan manusia:
1. Nyalakan Mini PC, tekan tombol `Del` atau `F2` berulang kali untuk masuk ke **BIOS Setup**.
2. Masuk ke menu **Chipset** atau **Advanced** $\to$ **Power Management Configuration**.
3. Cari parameter: `Restore AC Power Loss` atau `State After G3`.
4. Ubah nilainya dari `Power Off` menjadi **`Power On`**.
5. Tekan `F10` (Save and Exit).

### C. Manajemen Service 24/7 (PM2 Process Manager)
Untuk memastikan backend Express dan MQTT collector hidup kembali secara otomatis saat Windows booting:
```bash
# Install PM2 secara global
npm install -g pm2
npm install -g pm2-windows-startup

# Konfigurasi startup otomatis Windows
pm2-startup install

# Jalankan backend GAPIN
cd D:\Hooh_Lah\PLN\Gapin\Code\backend
pm2 start server.js --name "gapin-backend"

# Simpan daftar proses
pm2 save
```

### D. Akses Remote Aman: Tailscale VPN (Zero Open Port)
- Mini PC diinstal **Tailscale Windows Client** dan login dengan akun tim pengembang.
- Mini PC akan mendapatkan IP mesh privat (misal `100.85.20.10`).
- Pengembang dapat membuka **Remote Desktop (mstsc)** ke `100.85.20.10` atau membuka web dashboard di browser dari rumah/lapangan tanpa perlu menyewa IP publik statis dan tanpa membuka port router PLN.

---

## 📡 6. Daftar Endpoint REST API & Struktur Database

### Endpoint Aktif Backend (Port 5000):
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status server, engine database aktif, & status Google Drive |
| `GET` | `/api/telemetry/latest?gardu=G01` | Snapshot data telemetri paling mutakhir |
| `GET` | `/api/telemetry/history?gardu=G01&limit=50` | Riwayat time-series untuk grafik WebApp |
| `GET` | `/api/sim/quota` | Informasi kuota & sinyal seluler modem A7670C |
| `POST` | `/api/gdrive/sync` | Ekspor snapshot database & upload ke Google Drive PLN |
| `GET` | `/api/auth/google/login` | Otorisasi akun Google OAuth2 |
| `GET` | `/api/gdrive/files` | Daftar arsip file telemetri di Google Drive PLN |

### Skema Tabel Database (`gardu_telemetry`):
```sql
CREATE TABLE gardu_telemetry (
    id SERIAL PRIMARY KEY,                     -- ID Auto Increment
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Waktu pencatatan
    gardu_id VARCHAR(50) NOT NULL,             -- Contoh: 'G01', 'G02'
    v_r REAL, v_s REAL, v_t REAL,              -- Tegangan 3-Fasa (Volt)
    i_r REAL, i_s REAL, i_t REAL,              -- Arus 3-Fasa (Ampere)
    power_kw REAL,                             -- Daya Aktif Total (kW)
    temp_cable_r REAL,                         -- Suhu Kabel R (deg C)
    temp_cable_s REAL,                         -- Suhu Kabel S (deg C)
    temp_cable_t REAL,                         -- Suhu Kabel T (deg C)
    temp_room REAL,                            -- Suhu Ruang Panel (deg C)
    unbalance_pct REAL,                        -- Ketidakseimbangan Beban (%)
    anomaly_score REAL,                        -- Skor Anomali ML
    health_index INTEGER,                      -- Indeks Kesehatan Gardu (0-100)
    raw_json TEXT                              -- Payload JSON asli dari ESP32
);

CREATE INDEX idx_gardu_ts ON gardu_telemetry(gardu_id, timestamp);
```
