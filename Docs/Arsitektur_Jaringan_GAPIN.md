# Arsitektur Jaringan GAPIN
## Dokumen Referensi Teknis — Proyek Magang PLN

> **Hardware:** ESP32-WROOM-32E + SIMCom A7670C + SIM Publik Telkomsel  
> **Backend:** Mini PC (lokal di PLN) + PostgreSQL + Next.js WebApp  
> **Status:** Draft untuk review pembina magang

---

## Bagian 1 — Fondasi: SIM Publik Telkomsel, Apa Artinya?

Ini fondasi yang harus dipahami dulu sebelum membahas arsitektur.

Ketika modem A7670C menggunakan **SIM Telkomsel reguler** (bukan SIM M2M/enterprise),
maka modem mendapatkan IP dari jaringan **CGNAT (Carrier-Grade NAT)** Telkomsel.

### Apa itu CGNAT?

```
[ESP32 + A7670C]
       |
       | Mendapat IP internal Telkomsel, misal: 100.72.x.x
       | (bukan IP publik, tidak bisa dihubungi dari luar)
       |
  [Router Telkomsel]
       |
       | IP Publik Telkomsel (dipakai bersama ribuan pelanggan)
       v
  [INTERNET]
```

Konsekuensinya ada dua — dan keduanya menguntungkan kita:

| Sifat | Penjelasan | Dampak ke GAPIN |
|---|---|---|
| **Tidak bisa menerima koneksi masuk** | Tidak ada yang bisa "hubungi" ESP32 dari internet | Justru aman — ESP32 tidak bisa diserang langsung |
| **Bisa membuat koneksi keluar bebas** | ESP32 bisa connect ke server manapun di internet | Ini yang kita pakai — kirim data ke broker |

> **Kesimpulan:** SIM Publik Telkomsel cukup untuk kebutuhan GAPIN,
> selama kita hanya butuh ESP32 *mengirim data keluar*, bukan *menerima perintah masuk*.

### Perbandingan SIM Publik vs M2M

| Aspek | SIM Publik Telkomsel | SIM M2M/IoT Telkomsel |
|---|---|---|
| IP Address | Privat via CGNAT (dinamis) | Bisa IP publik/statis |
| Bisa dapat koneksi masuk | Tidak | Bisa (dengan konfigurasi) |
| Bisa kirim data keluar | Ya | Ya |
| APN | internet | Khusus (misal: `telkomsel.m2m`) |
| Kontrak | Tidak perlu | Perlu kontrak enterprise |
| Harga | Normal (pulsa + paket) | Lebih mahal, per unit/bulan |
| Cocok untuk GAPIN? | **Ya, cukup** | Ya, tapi overkill untuk magang |

---

## Bagian 2 — Alur Data: Dari Sensor ke Dashboard

Ini perjalanan sebuah data pembacaan sensor dari gardu PLN sampai tampil di layar:

```
============================================================
  LAYER 1: HARDWARE (Di Gardu Distribusi PLN)
============================================================

  [Sensor MLX90614]  ──(I2C SDA/SCL)──►
  [RTC DS3231]       ──(I2C SDA/SCL)──►  [ESP32-WROOM-32E]
  [Energy Meter]     ──(RS485 Modbus)──►       │
                                               │ UART TX/RX
                                               │ + AT Commands
                                               ▼
                                        [SIMCom A7670C]
                                               │
                                               │ Radio 4G LTE
                                               │ (SIM Telkomsel)

============================================================
  LAYER 2: TRANSPORT (Di Jaringan Telkomsel → Internet)
============================================================

                                               │
                                               │ Koneksi KELUAR (Outbound)
                                               │ Protokol: MQTTS
                                               │ Port: 8883
                                               │ Enkripsi: TLS 1.2/1.3
                                               ▼
                                  [ INTERNET — OPEN ]

============================================================
  LAYER 3: MESSAGE BROKER (Di Cloud)
============================================================

                                               │
                                               ▼
                                    ┌──────────────────────┐
                                    │   MQTT BROKER Cloud  │
                                    │  (HiveMQ / EMQX)     │
                                    │                      │
                                    │  Topics:             │
                                    │  gapin/{id}/data     │
                                    │  gapin/{id}/status   │
                                    │                      │
                                    │  Auth: TLS + user/pw │
                                    └──────────┬───────────┘
                                               │
                                               │ Subscribe (Outbound
                                               │ dari Mini PC ke broker)

============================================================
  LAYER 4: MINI PC (Di Kantor / Ruang Server PLN)
============================================================

                                               │
                                               ▼
                              ┌────────────────────────────────┐
                              │          MINI PC PLN           │
                              │                                │
                              │  ┌──────────────────────────┐  │
                              │  │  Worker Script (Python)  │  │
                              │  │  - Subscribe MQTT topic  │  │
                              │  │  - Parse & validasi JSON │  │
                              │  │  - Insert ke PostgreSQL  │  │
                              │  └──────────┬───────────────┘  │
                              │             │                   │
                              │             ▼                   │
                              │  ┌──────────────────────────┐  │
                              │  │  PostgreSQL Database     │  │
                              │  │  - readings (telemetri)  │  │
                              │  │  - nodes (identitas)     │  │
                              │  │  - alerts (peringatan)   │  │
                              │  └──────────┬───────────────┘  │
                              │             │                   │
                              │             ▼                   │
                              │  ┌──────────────────────────┐  │
                              │  │  Next.js WebApp + API    │  │
                              │  │  GET /api/readings       │  │
                              │  │  GET /api/alerts         │  │
                              │  │  Diakses via LAN PLN     │  │
                              │  └──────────────────────────┘  │
                              └────────────────────────────────┘

============================================================
  LAYER 5: USER (Di PC/Laptop dalam LAN PLN, atau via VPN)
============================================================

  [Browser PLN User] ──HTTP/HTTPS──► [WebApp di Mini PC]
  [Laptop Developer] ──Tailscale──►  [Mini PC (SSH + WebApp)]
```

---

## Bagian 3 — Arsitektur yang Direkomendasikan (Sesuai Arahan Pembina)

### Opsi UTAMA (Rekomendasi): Mini PC Lokal + Cloud MQTT Broker

Ini arsitektur yang paling sesuai dengan lingkungan PLN karena:
- Data tersimpan lokal di kantor PLN (tidak keluar ke server asing)
- Mini PC hanya membuat koneksi *keluar* ke broker, tidak ada port masuk
- WebApp bisa diakses dari dalam LAN PLN tanpa perlu internet

```
[ Gardu PLN ]         [ Internet ]          [ Kantor PLN ]
                                           ┌──────────────┐
[ESP32+A7670C]──4G──►[MQTT Broker]◄──Sub──│   Mini PC    │
                       (HiveMQ/EMQX)       │  + PostgreSQL│
                                           │  + Next.js   │
                                           └──────┬───────┘
                                                  │
                                         [LAN PLN / Browser]
                                                  │
                                         [Tailscale — Developer]
```

**Catatan penting:** Mini PC di sini berperan sebagai:
1. **Subscriber** MQTT — menarik data dari broker (koneksi keluar)
2. **Server Database** — PostgreSQL berjalan lokal
3. **Web Server** — Next.js melayani dashboard

---

### Opsi ALTERNATIF A: Full Cloud (Backup, jika Mini PC tidak tersedia)

```
[ESP32+A7670C]──4G──►[MQTT Broker Cloud]──►[Worker di Railway/Render]
                                                      │
                                              [Supabase PostgreSQL]
                                                      │
                                           [Next.js di Vercel]
                                                      │
                                          [Browser Publik via HTTPS]
```

Cocok untuk demonstrasi atau jika Mini PC sedang tidak beroperasi.

---

### Opsi ALTERNATIF B: Self-Hosted Penuh (Tanpa Cloud Broker)

```
[ESP32+A7670C]──4G──►[Mosquitto Broker di VPS]◄──Sub──[Mini PC PLN]
                                                              │
                                                      [PostgreSQL Lokal]
                                                              │
                                                    [Next.js WebApp Lokal]
```

Biaya lebih besar (perlu sewa VPS), tapi tidak bergantung layanan pihak ketiga sama sekali.

---

## Bagian 4 — Rincian Komponen dan Harga

### 4.1 MQTT Broker

Broker adalah "jembatan" utama antara ESP32 di lapangan dan sistem di kantor PLN.

| Provider | Tier | Kapasitas | Harga/bulan | Cocok untuk |
|---|---|---|---|---|
| **HiveMQ Cloud** | Serverless Free | 100 koneksi, 10 GB data | **Gratis** | Demo / Magang |
| **HiveMQ Cloud** | Starter | 100 koneksi, unlimited data | ~$19 (≈ Rp 300rb) | Produksi kecil |
| **HiveMQ Cloud** | Professional | 1000 koneksi, SLA 99.9% | ~$49 (≈ Rp 780rb) | Produksi PLN |
| **EMQX Cloud** | Serverless | 1 juta menit sesi/bulan | **Gratis** | Demo / Magang |
| **EMQX Cloud** | Dedicated | Terpisah, SLA 99.99% | ~$74/bulan (≈ Rp 1.2jt) | Produksi enterprise |
| **Mosquitto di VPS** | Self-hosted | Tidak terbatas | Biaya VPS saja | Full control |

> **Rekomendasi Magang:** HiveMQ Cloud Free atau EMQX Cloud Free — cukup untuk 1-2 perangkat ESP32.
> **Rekomendasi Produksi PLN:** HiveMQ Professional atau EMQX Dedicated untuk SLA dan enkripsi enterprise.

---

### 4.2 Database PostgreSQL

| Pilihan | Lokasi | Harga | Kelebihan | Kekurangan |
|---|---|---|---|---|
| **Di Mini PC (Self-hosted)** | Lokal PLN | Gratis (sudah ada Mini PC) | Data tidak kemana-mana, latensi rendah | Mini PC harus nyala terus |
| **Supabase Free** | Cloud AWS | **Gratis** (500MB, 2GB bandwidth) | Mudah setup, ada dashboard visual | Data di server luar negeri |
| **Supabase Pro** | Cloud AWS | $25/bulan (≈ Rp 400rb) | 8GB storage, backup otomatis | Biaya bulanan |
| **Railway** | Cloud | Gratis ($5 kredit/bulan) | Deploy mudah via GitHub | Batas kredit |
| **Neon** | Cloud | **Gratis** (0.5GB, auto-pause) | Serverless, gratis permanen | DB pause jika idle |

> **Rekomendasi Magang + Mini PC:** Install PostgreSQL langsung di Mini PC — paling simpel, gratis, dan data tidak keluar dari PLN.

---

### 4.3 WebApp Hosting (Next.js Dashboard)

| Pilihan | Lokasi | Harga | Cocok untuk |
|---|---|---|---|
| **Di Mini PC (Nginx/PM2)** | Lokal PLN | Gratis | Akses via LAN PLN atau Tailscale |
| **Vercel** | Cloud | **Gratis** (hobby tier) | Demo, akses publik internet |
| **Vercel Pro** | Cloud | $20/bulan (≈ Rp 320rb) | Tim, custom domain, analytics |
| **Railway** | Cloud | ~$5/bulan | Alternatif Vercel |
| **VPS Lokal Indonesia** | Cloud | Rp 50rb–300rb/bulan | Self-hosted, IP Indonesia |

> **Rekomendasi Magang + Mini PC:** Jalankan Next.js via PM2 di Mini PC, akses dari dalam LAN PLN.
> Tambahkan **Tailscale** untuk akses remote dari laptop developer.

---

### 4.4 Tailscale (Remote Access Developer)

Tailscale membuat "jaringan privat" antara Mini PC di PLN dan laptop developer —
tanpa perlu port forwarding atau IP publik.

| Tier | Jumlah Device | Harga | Cocok untuk |
|---|---|---|---|
| **Personal Free** | 100 device, 3 user | **Gratis** | Magang / development |
| **Personal Pro** | 100 device, unlimited user | $6/bulan/user (≈ Rp 95rb) | Tim kecil |
| **Business** | Tidak terbatas | $6/user/bulan | Enterprise PLN |

> **Rekomendasi:** Tailscale Personal Free cukup untuk seluruh tim magang.

---

### 4.5 VPS (Jika Broker Self-Hosted dengan Mosquitto)

Jika memilih Mosquitto di VPS alih-alih HiveMQ Cloud:

| Provider | Spesifikasi | Harga/bulan | Lokasi |
|---|---|---|---|
| **Biznet GioCloud** | 1 vCPU, 1GB RAM | Rp 55.000 | Indonesia |
| **IDCloudHost** | 1 vCPU, 1GB RAM | Rp 60.000 | Indonesia |
| **Hostinger VPS** | 1 vCPU, 4GB RAM | ~Rp 80.000 | Global |
| **DigitalOcean Droplet** | 1 vCPU, 1GB RAM | $6 (≈ Rp 95rb) | Singapore |
| **AWS Lightsail** | 1 vCPU, 1GB RAM | $3.5 (≈ Rp 55rb) | Singapore |

> Untuk Mosquitto + Let's Encrypt SSL, VPS 1GB RAM sudah lebih dari cukup.

---

## Bagian 5 — Perbandingan Biaya Total per Skenario

### Skenario 1: Magang — Gratis Semua (Proof of Concept)

| Komponen | Pilihan | Biaya/bulan |
|---|---|---|
| MQTT Broker | HiveMQ Cloud Free | Rp 0 |
| Database | PostgreSQL di Mini PC | Rp 0 |
| WebApp | Next.js di Mini PC (PM2) | Rp 0 |
| Remote Access | Tailscale Personal Free | Rp 0 |
| SIM Data ESP32 | Telkomsel (paket IoT 1GB) | ~Rp 15.000 |
| **Total** | | **~Rp 15.000/bulan** |

---

### Skenario 2: Produksi — Berbayar, Semi-Professional

| Komponen | Pilihan | Biaya/bulan |
|---|---|---|
| MQTT Broker | HiveMQ Cloud Starter | ~Rp 300.000 |
| Database | PostgreSQL di Mini PC | Rp 0 |
| WebApp | Next.js di Mini PC + Nginx | Rp 0 |
| Remote Access | Tailscale Personal Pro (1 user) | ~Rp 95.000 |
| SIM Data ESP32 | Telkomsel (paket 3GB) | ~Rp 35.000 |
| **Total** | | **~Rp 430.000/bulan** |

---

### Skenario 3: Produksi Enterprise PLN — Full Security & SLA

| Komponen | Pilihan | Biaya/bulan |
|---|---|---|
| MQTT Broker | EMQX Cloud Dedicated / HiveMQ Pro | ~Rp 1.200.000 |
| Database | PostgreSQL di server PLN + backup | Rp 0 (infra PLN) |
| WebApp | Di server PLN (self-hosted) | Rp 0 |
| Remote Access | Tailscale Business | ~Rp 95.000/user |
| SIM Data ESP32 | SIM M2M Telkomsel | Sesuai kontrak |
| **Total** | | **~Rp 1.300.000+/bulan** |

---

## Bagian 6 — Checklist Keamanan End-to-End (5 Layer)

### Layer 1: ESP32 ke MQTT Broker (Seluler)
- [ ] Gunakan MQTTS port **8883** (bukan port 1883 yang cleartext)
- [ ] CA Certificate broker di-upload ke memori flash A7670C via `AT+CCERTDOWN`
- [ ] Biarkan **modem A7670C yang handle TLS** — jangan ESP32 software TLS (hemat RAM)
- [ ] Setiap ESP32 punya **username + password unik** di broker
- [ ] Client ID MQTT menggunakan ID gardu (misal: `gapin-node-G01`)

### Layer 2: MQTT Broker ke Worker (Cloud Internal)
- [ ] Worker script punya credential **berbeda** dari ESP32
- [ ] ACL (Access Control List): ESP32 hanya boleh **publish**, Worker hanya boleh **subscribe**
- [ ] Tidak ada anonymous access ke broker
- [ ] Monitor koneksi aktif di dashboard broker — deteksi anomali

### Layer 3: Worker ke Database (Mini PC Lokal)
- [ ] PostgreSQL hanya mendengarkan di `localhost` (tidak terbuka ke LAN PLN)
- [ ] Gunakan database user dengan hak minimum: **hanya INSERT** ke tabel readings
- [ ] Semua kredensial disimpan di environment variable `.env`, tidak hardcode
- [ ] Aktifkan `pg_log` untuk audit trail query

### Layer 4: WebApp ke Database via API
- [ ] **Jangan pernah expose PostgreSQL langsung ke browser**
- [ ] Semua akses database lewat Next.js API Routes sebagai gateway
- [ ] Tambahkan autentikasi login (NextAuth.js / username-password) untuk user PLN
- [ ] HTTPS: gunakan Nginx reverse proxy + Let's Encrypt jika WebApp diakses via internet

### Layer 5: Akses Remote Developer
- [ ] **Tailscale** sebagai satu-satunya jalur akses remote ke Mini PC
- [ ] Tidak ada port yang dibuka ke internet (tidak ada port forwarding di router PLN)
- [ ] Mini PC menggunakan autentikasi SSH dengan key pair (bukan password)
- [ ] Nonaktifkan login SSH password: `PasswordAuthentication no` di `/etc/ssh/sshd_config`

---

## Bagian 7 — Ringkasan Keputusan Arsitektur

| Pertanyaan | Jawaban untuk Magang PLN |
|---|---|
| SIM Publik Telkomsel bisa dipakai? | Ya — kita hanya butuh koneksi keluar (outbound) |
| Apakah perlu SIM M2M? | Tidak wajib untuk magang/demo |
| Mini PC wajib? | Ya, sesuai arahan pembina magang |
| PostgreSQL di mana? | Di Mini PC, lokal — data tidak keluar dari PLN |
| Worker script di mana? | Di Mini PC, proses background (PM2/systemd) |
| WebApp diakses dari mana? | Dari dalam LAN PLN, atau via Tailscale untuk developer |
| MQTT Broker di mana? | Di cloud (HiveMQ Free) — Mini PC hanya subscribe keluar |
| Apakah data bisa hilang saat sinyal drop? | Perlu tambahkan buffer lokal di firmware ESP32 (next step) |
| Koneksi berjalan otomatis? | Ya — selama ada sinyal dan Mini PC nyala |

---

## Bagian 8 — Yang Perlu Diimplementasi Berikutnya

Urutan pengerjaan yang disarankan:

```
[1] Setup HiveMQ Cloud → buat cluster, credentials, ACL
       |
[2] Konfigurasi AT Command A7670C → MQTTS + upload CA cert ke modem
       |
[3] Firmware ESP32 → publish data JSON ke broker via AT command
       |
[4] Worker Script Python → subscribe broker, insert ke PostgreSQL
       |
[5] Install PostgreSQL + schema tabel di Mini PC
       |
[6] Jalankan Next.js WebApp di Mini PC via PM2
       |
[7] Setup Tailscale di Mini PC + laptop developer
       |
[8] Test end-to-end: sensor → dashboard
       |
[9] (Opsional) Tambah offline buffer di firmware ESP32 dengan SPIFFS
```
