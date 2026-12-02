# MASTER BLUEPRINT & ONTOLOGI REKAYASA PROJECT GAPIN

**Gardu Pintar Integrasi Telemetri IoT 4G LTE — PT PLN (Persero) UID Jawa Timur UP3 Mojokerto**  
_Status Proyek: Production Pre-Deployment / Bench Testing (Dokumen Panduan Lanjutan Penuh untuk Tim Penerus PLN)_

Dokumen ini merupakan **kitab rujukan teknis terpadu (_Master Engineering Ontology_)** untuk meneruskan Project GAPIN dari tahap uji bangku hingga instalasi produksi penuh di gardu distribusi PLN UP3 Mojokerto. Seluruh detail perangkat keras, alasan fisika pemilihan setiap resistor dan kapasitor, pemetaan seluruh pin PCB, _troubleshooting_ RS-485 & serial, bedah kode _Firmware_–_Backend_–_Webapp_–_Android_, hingga daftar belanja komponen (_BOM_) dirangkum lengkap agar tim penerus tidak melewatkan satu detail pun dan tidak mengulangi kesalahan teknis yang pernah terjadi.

---

> [!NOTE]
> **Baru Mengenal Git, VS Code, Node.js, KiCad, atau Android Studio?**  
> Baca terlebih dahulu **[`PANDUAN.md`](./PANDUAN.md)** — panduan pemula *Zero-to-Hero* langkah demi langkah dari nol (cara daftar & install Git, cara `clone`/`pull`/`commit`/`push`, peta folder, ekstensi VS Code, KiCad, hingga kamus error umum).

## DAFTAR ISI

1. [Navigasi Repositori & _The Holy Trinity of Docs_](#1-navigasi-repositori--the-holy-trinity-of-docs)
2. [Arsitektur Sistem, Concept Map, Topologi, & Alur Data](#2-arsitektur-sistem-concept-map-topologi--alur-data)
3. [Ontologi Lengkap Perangkat Keras (Cara Kerja, PSU vs Adaptor, Resistor/Kapasitor, Kalibrasi, & Maintenance)](#3-ontologi-lengkap-perangkat-keras)
4. [Pemetaan Lengkap Seluruh Pin PCB KiCad (`J1`–`J11`), Visual, Opsi 2-Layer vs 1-Layer, & Usulan Revisi](#4-pemetaan-lengkap-seluruh-pin-pcb-kicad-j1j11-visual--usulan-revisi)
5. [Deep-Dive RS-485 Modbus RTU, Masalah Serial (`0xE2` & Loopback), & Cara Cek Serial](#5-deep-dive-rs-485-modbus-rtu-masalah-serial--cara-cek-serial)
6. [Bedah Rinci Kode Perangkat Lunak (Firmware, Backend, Webapp, Android, & Ekspansi Multi-Gardu)](#6-bedah-rinci-kode-perangkat-lunak)
7. [BOM Belanja Lanjutan, Daftar Jebakan Fatal, SOP Eksekusi, & Roadmap 4 Pilar](#7-bom-belanja-lanjutan-daftar-jebakan-fatal-sop-eksekusi--roadmap-4-pilar)
8. [Panduan Teknis Pengembangan Lanjutan (Yang Perlu Diselesaikan Tim PLN)](#8-panduan-teknis-pengembangan-lanjutan-yang-perlu-diselesaikan-tim-pln)

---

## 1. Navigasi Repositori & _The Holy Trinity of Docs_

Sebelum menyentuh kode atau desain PCB pada repositori `Gapin`, setiap pengembang atau tim penerus wajib memahami **The Holy Trinity of Docs** di root repositori:

| Berkas Dokumen                                                 | Peran Resmi         | Isi Utama & Kapan Harus Dibaca                                                                                                                                                                                                                                       |
| -------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[`README.md`](./README.md)**                                 | **Wajah Proyek**    | Gambaran arsitektur tingkat tinggi, tabel pinout cepat, struktur folder, dan SOP keselamatan kelistrikan dasar.                                                                                                                                                      |
| **[`RULEBOOK.md`](./RULEBOOK.md)**                             | **Kitab Hukum**     | 6 Pilar aturan main wajib: _Safety First_, **Gitflow 3-level** (`main` dilarang commit langsung; `develop` tempat integrasi; _feature branch_ lokal), **Atomic & Conventional Commits**, standar penulisan C++/KiCad/Next.js, serta **Zero Hardcoding Credentials**. |
| **[`WHITEBOARD.md`](./WHITEBOARD.md)**                         | **Dapur Kotor**     | _Grand Plan_ mutakhir, **Roadmap 4 Pilar**, log ide arsitektur abadi, audit teknis (_RS-485 DI/RO_, kuota EMQX `178 MB/bulan`), dan catatan _bug_ historis.                                                                                                          |
| **[`BLUEPRINT.md`](./BLUEPRINT.md)**                           | **Master Ontology** | Dokumen ini — panduan teknis tuntas _hardware_ hingga _software_ untuk meneruskan proyek ke tahap produksi.                                                                                                                                                          |

### Peta Direktori Utama Repositori

- `Code/Firmware/` — Proyek PlatformIO C++ untuk `ESP32` (`src/main.cpp`, `platformio.ini`).
- `Code/backend/` — Peladen Node.js Express (`server.js`, `mqttCollector.js`, `db.js`, `gdriveSync.js`, `.env.example`).
- `Code/webapp/` — Dasbor Web Next.js 16 (`src/app/` 6 halaman, `src/context/`, `src/lib/`, `src/components/`).
- `Code/aplikasi/` — Purwarupa aplikasi Android Kotlin Jetpack Compose (`GAPIN SCADA Mobile`).
- `DesainPCB/` — Proyek KiCad 10 (`DesainPCB.kicad_sch`, `DesainPCB.kicad_pcb` **0 Error DRC**, `Gerber_GAPIN/`).
- `Docs/` — Datasheet komponen (`A7670`, `ESP32`, `DS3231`, `MAX481/3485`), PRD, roadmap, `Docs/Image/`, dan `Docs/Blueprint_Assets/`.

### Matriks Status Terkini Proyek

| Subsistem                     | Status Saat Ini                                                                      | Pekerjaan Tersisa untuk Penerus                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| **Firmware ESP32**            | **Siap Pakai** (`pio run` sukses, filter anti-_loopback_ & _Watchdog_ 4 lapis aktif) | Uji pembacaan register langsung dari `FORT FCN300` berbeban & verifikasi sensor ke-3 (`0x5C`)  |
| **Desain PCB KiCad**          | **Revisi 2 — `0 Error DRC`, `0 Unconnected`**                                        | Pilih cetak pabrik **2-Layer PTH** (ekspor ulang Gerber) atau _redesign_ **1-Layer**           |
| **Hardware Bench**            | **Teruji Parsial** (`PSU 5,20 V`, I2C `0x5A/0x5B/0x68/0x57` OK)                      | Uji isolasi modem `A7670C` langsung ke `PSU 5 V / 6 A`; ganti modem jika regulator mati        |
| **Power Meter `FORT FCN300`** | **Teridentifikasi 100%** (terminal `11–14`, `4–9`, `1–2`, `58–59`)                   | Pengawatan ke busbar PHB-TR, CT `.../5 A`, Fuse `2 A`, kabel STP RS-485, & setel menu CT Ratio |
| **Backend Server**            | **Aktif Normal** (`SQLite` + `Google Drive OAuth2` siap)                             | Buat `.env` dari `.env.example`, isi kuota SIM M2M, aktifkan `PostgreSQL` untuk produksi       |
| **Webapp Dashboard**          | **Lengkap 6 Halaman + Ekspor CSV & PDF**                                             | Validasi data _live_ saat node lapangan aktif + pengembangan `.xlsx` 4-sheet (Pilar 2)         |
| **Aplikasi Android**          | **UI Purwarupa Berjalan (_Demo Mode_)**                                              | Hubungkan `GapinViewModel.kt` ke REST API _backend_ / MQTTS produksi (Pilar 4)                 |

---

## 2. Arsitektur Sistem, Concept Map, Topologi, & Alur Data

Sistem GAPIN menghubungkan titik ukur kelistrikan dan termal di dalam panel Hubung Bagi Tegangan Rendah (**PHB-TR**) gardu distribusi menuju dasbor pemantauan ruang kontrol dan luaran laporan operasional PLN.

### 2.1 Peta Konsep & Arsitektur _End-to-End_

![Concept Map GAPIN](./Docs/Image/Concept%20Map.png)
*Gambar 2.1 Peta Konsep (*Concept Map*) Ekosistem Gardu Pintar GAPIN.*

![Arsitektur End-to-End GAPIN](./Docs/Blueprint_Assets/arsitektur_end_to_end_gapin.png)
*Gambar 2.2 Arsitektur Sistem *End-to-End* 4 Lapisan Project GAPIN.*

### 2.2 Topologi Jaringan & Alur Data (_Data Flowchart_)

![Topologi Jaringan GAPIN](./Docs/Image/Topologi_Jaringan.png)
_Gambar 2.3 Topologi Jaringan Komunikasi Telemetri Gardu Distribusi._

![Data Flowchart GAPIN](./Docs/Image/Data_Flowchart.png)
*Gambar 2.4 Diagram Alir Data (*Data Flowchart*) Awal Sistem GAPIN.*

![Flowchart Firmware hingga Ekspor Laporan](./Docs/Blueprint_Assets/flowchart_firmware_dan_pipeline_excel.png)
_Gambar 2.5 Flowchart Terintegrasi dari Eksekusi Firmware ESP32 hingga Generasi Laporan CSV/Excel dan PDF._

**Ringkasan Alur Kerja 6 Langkah:**

1. **Akuisisi Lapangan:** `FORT FCN300` mengukur tegangan 3-fasa, arus sekunder CT, daya aktif, dan frekuensi; `3× MLX90614` mengukur suhu busbar R, S, T tanpa sentuh; `DS3231` menjaga waktu luring.
2. **Pemrosesan Edge (`ESP32`):** Membaca Modbus RTU (`UART2`) + I2C tiap `1` detik, memproteksi nilai `NaN`, dan mengevaluasi kondisi kirim (_interval 10 detik_ atau _delta-trigger_ $\Delta V \ge 10\text{ V}$ / $\Delta T \ge 2^\circ\text{C}$).
3. **Transmisi 4G LTE (`A7670C`):** Mengirim _payload_ JSON ringkas (`~140–220 byte`) via **MQTTS TLS porta `8883`** ke broker **EMQX Serverless**.
4. **Ingesti Backend (`Node.js`):** `mqttCollector.js` menghitung _NEMA Unbalance %_, _Anomaly Score_, dan _Health Index_, lalu menyimpannya ke `SQLite`/`PostgreSQL` (`db.js`) dan mencadangkannya ke Google Drive (`gdriveSync.js`).
5. **Visualisasi Web & Mobile:** Webapp Next.js (`port 3000`) berlangganan langsung via `WSS (:8084)` + menarik riwayat REST API (`:5000`); Aplikasi Android (`Code/aplikasi`) disiapkan sebagai klien bergerak petugas Yantek.
6. **Pelaporan Resmi PLN:** Halaman `/laporan` menggabungkan histori telemetri dan _Shift Logbook_ menjadi berkas **CSV 16 kolom (Microsoft Excel)** dan **PDF Laporan Shift** berkop PT PLN UP3 Mojokerto.

---

## 3. Ontologi Lengkap Perangkat Keras

### 3.1 Catu Daya: PSU `5 V / 6 A` vs Adaptor Langsung

- **Kenapa Sistem Memakai `PSU 5 V / 6 A` (Bukan `5 V / 1 A` atau USB Laptop)?**
  Saat modem 4G LTE `SIMCom A7670C` melakukan registrasi BTS atau memancarkan paket data (_RF TX Burst_), arus sesaat melonjak hingga **`2 A`** dalam orde milidetik. Jika disuplai dari USB laptop (`maks 0,5 A`) atau adaptor `1 A`, tegangan `5 V` langsung merosot (_voltage sag / brownout_) sehingga modem dan `ESP32` berulang kali _restart_. `PSU 5 V / 6 A` menyediakan ruang cadangan arus (_headroom_) `3×` lipat, beroperasi dingin 24/7, dan tegangan kosongnya (`5,20 V`) tepat berada dalam batas aman (`4,75–5,50 V`).
- **Apakah Boleh Menggunakan Adaptor Langsung Tanpa PSU Jaring-Jaring?**
  **BOLEH**, asalkan memenuhi **4 syarat wajib**:
  1. **Tipe _Industrial DIN-Rail SMPS_ (contoh: MeanWell HDR-30-5 `5 V / 3 A` atau HDR-60-5 `5 V / 6,5 A`)** — sangat rapi dipasang di rel DIN dalam box panel IP65 dan didesain hidup 24 jam pada suhu panel panas (`50–60°C`).
  2. **Arus keluaran minimum `3 A` (ideal `5 A–6 A`)** dengan tegangan teregulasi **`5,0 V – 5,2 V DC`**.
  3. **DILARANG menggunakan _charger_ HP murahan / adaptor dinding plastik biasa** karena _ripple_ tegangannya tinggi, tidak tahan suhu panas gardu, tidak memiliki isolasi surja memadai, dan rawan meleleh saat operasi 24/7.
  4. **Proteksi Sisi AC `220 V`:** Input AC ke PSU/Adaptor wajib melewati **MCB `2 A`** dan sangat disarankan ditambah **Surge Protection Device (SPD) / Varistor MOV `275 VAC`** untuk meredam lonjakan induksi petir pada jaringan distribusi.

### 3.2 Mengapa Resistor `R1/R2 = 4,7 kΩ` dan Kapasitor `C1 = 100 µF` + `C2 = 100 nF` Wajib Tepat di Nilai Tersebut?

#### A. Resistor _Pull-Up_ Bus I2C (`R1` & `R2` = `4,7 kΩ` ke `+3,3 V`)

- **Cara Kerja:** Jalur `SDA` dan `SCL` pada protokol I2C bersifat **_open-drain_** (chip hanya bisa menarik jalur ke `GND` / logika `0`, tidak bisa mendorongnya ke `3,3 V` / logika `1`). `R1` (pada `SCL`) dan `R2` (pada `SDA`) bertugas menarik kembali tegangan ke `+3,3 V` saat bus dilepas.
- **Mengapa Tepat `4,7 kΩ`?**
  - Di sistem GAPIN, bus I2C melayani **4 perangkat paralel** (`3× MLX90614` + `RTC DS3231`) dengan kabel menuju busbar yang memiliki kapasitansi parasitik.
  - Pada tegangan `3,3 V`, arus _sink_ melalui `4,7 kΩ` adalah $I = \frac{3,3\text{ V}}{4700\ \Omega} \approx 0,70\text{ mA}$ — sangat aman di bawah batas maksimum standar I2C (`3 mA`), sekaligus cukup kuat menghasilkan _rise-time_ sinyal kotak yang tajam pada kecepatan `100 kHz`.
  - **Jika nilai terlalu besar (misal `10 kΩ – 47 kΩ`):** Sinyal naik terlalu lambat (membulat seperti sirip hiu) akibat kapasitansi kabel panjang $\to$ sensor `MLX90614` gagal terbaca (`NACK`) atau membaca suhu `NaN`.
  - **Jika nilai terlalu kecil (misal `1 kΩ`):** Arus tarik terlalu besar (apalagi modul RTC/sensor kadang sudah punya pull-up internal paralel) $\to$ pin `ESP32` kesulitan menarik tegangan benar-benar ke `0 V` (_LOW_ tidak terbaca).

#### B. Pasangan Kapasitor Penyangga Daya (`C1 = 100 µF / 25 V` Elco + `C2 = 100 nF` Keramik Kode `104`)

- **Mengapa Harus Sepasang (Besar + Kecil) di Dekat Pin `VIN`–`GND` Modem?**
  1. **`C1` — Kapasitor Elektrolit `100 µF / 25 V` (boleh dinaikkan hingga `470 µF / 25 V`):** Berfungsi sebagai **reservoir energi lokal (_bulk capacitance_)**. Ketika modem `A7670C` tiba-tiba menyedot lonjakan arus `2 A` dalam hitungan milidetik, induktansi kabel dari PSU tidak sanggup merespons seketika; `C1` langsung memasok arus instan tersebut agar rel `5 V` tidak jatuh di bawah `4,5 V`. Rating tegangan **`25 V`** dipilih untuk margin keamanan (_derating_ 5× dari `5 V`) agar elektrolitnya awet bertahun-tahun di dalam panel gardu yang panas.
  2. **`C2` — Kapasitor Keramik `100 nF` (kode `104`):** Elco `100 µF` memiliki ESR/induktansi internal sehingga lambat meredam derau frekuensi tinggi (MHz). `C2` keramik non-polar dipasang paralel tepat di samping `C1` untuk **membuang _high-frequency switching noise_ dan interferensi RF modem / trafo gardu langsung ke `GND`**.

### 3.3 Ensiklopedia Per Komponen: Cara Kerja, Kalibrasi, Uji Pra-Pasang, & _Maintenance_

| Komponen                         | Cara Kerja Singkat                                                                                              | Hal Wajib Dilakukan & Kalibrasi / Uji Pra-Pasang                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Pengecekan & _Maintenance_ Berkala                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ESP32-WROOM-32U (38-Pin)**     | Otak kendali dual-core `240 MHz`, mengelola 3 UART (`USB`, `Modem`, `RS-485`) & I2C.                            | • **Jangan pernah beri pull-up eksternal ke `3,3 V` pada `GPIO 12`** (_MTDI strapping pin_ — bila HIGH saat boot, flash pindah ke `1,8 V` dan gagal boot!).<br>• Uji _flashing_ PlatformIO (`pio run -t upload`) & pastikan `3V3` pin terukur `3,28–3,33 V`.                                                                                                                                                                                                                                                                                                                  | Cek kestabilan _uptime_ di `/hardware`; pastikan tidak ada korosi di pin soket header.                                                               |
| **Modem `FS-MCore-A7670C V1.2`** | Modem seluler 4G LTE Cat.1 berbasis AT Command (`115200 bps`) dengan stack MQTTS TLS internal.                  | • **WAJIB pasang antena eksternal 4G LTE sebelum menyalakan daya** (menyalakan tanpa antena merusak PA RF).<br>• Keluarkan antena ke **luar box panel besi** (menghindari _Faraday Cage_).<br>• Uji isolasi: suplai `+5,20 V` langsung ke Pin 1–2; cek LED `P` (merah) nyala & Pin 7 (`PWK`) terukur `~1,8–3,0 V`.                                                                                                                                                                                                                                                            | Pantau kualitas sinyal `CSQ` (ideal `> 15`) dan sisa kuota SIM di dasbor; isi ulang paket data sebelum habis lalu jalankan `RESET_QUOTA`.            |
| **Power Meter `FORT FCN300`**    | Mengukur tegangan 3-fasa, arus sekunder CT `.../5 A`, daya, dan frekuensi; mengirim data via Modbus RTU RS-485. | • **Wajib setel menu tombol depan** (password default `0001`/`1000`): `Addr = 1`, `Baud = 9600`, `Parity = None (8-N-1)`, dan **`CT Ratio` sesuai rasio CT gardu** (misal `200/5A` $\to$ rasio `40`).<br>• Pasang **Fuse `2 A`** di jalur `Ua, Ub, Uc` & **grounding bersama sisi `S2`** ketiga CT.                                                                                                                                                                                                                                                                           | Cek kekencangan baut terminal `4–9` (sekunder CT **dilarang keras terbuka saat berbeban!**) dan verifikasi kesamaan nilai layar LCD meter vs Webapp. |
| **3× Sensor Suhu `MLX90614`**    | Sensor termopile inframerah _non-contact_ (`I2C / SMBus`), membaca suhu objek & suhu ruang.                     | • **Ubah alamat EEPROM sensor baru:** Dari pabrik semua beralamat `0x5A`. Saat mengganti sensor Fasa S (`0x5B`) atau T (`0x5C`), pasang **1 sensor sendirian**, jalankan skrip ubah EEPROM I2C, lalu **cabut-pasang daya (_power-cycle_)** agar alamat tersimpan.<br>• **Jarak bidik & emisivitas:** Pasang jarak **`2–5 cm`** tegak lurus sambungan busbar/sepatu kabel (agar FOV tidak meleset ke dinding panel). Pada tembaga baru yang mengkilap, tempel isolasi/cat _matte_ hitam tahan panas pada titik ukur lalu kalibrasi banding terhadap **_thermogun_ optik PLN**. | Bersihkan lensa sensor dari debu/minyak tiap 6 bulan dengan kain mikrofiber kering (debu menutupi radiasi IR dan membuat suhu terbaca lebih rendah). |
| **Modul `MAX485 XY-017`**        | _Transceiver_ pengubah sinyal TTL `UART2` ESP32 menjadi sinyal diferensial tahan derau `RS-485 (A/B)`.          | • Gunakan kabel **STP (Belden 9841)** untuk jalur `A`–`B`; _grounding_ anyaman _shield_ hanya di **satu ujung** (sisi panel) agar bebas _ground loop_.<br>• Jika jarak kabel `> 10 m`, aktifkan resistor terminasi `120 Ω` di ujung bus.                                                                                                                                                                                                                                                                                                                                      | Cek kode error Modbus (`mb`) di `/hardware` (harus `0x00`); cek tegangan diferensial `A`–`B` multimeter.                                             |
| **RTC `DS3231`**                 | Jam waktu nyata presisi tinggi (berkompensasi suhu) dengan baterai cadangan `CR2032`.                           | • Uji deteksi alamat `0x68` (dan EEPROM `0x57`) via I2C scan; pastikan baterai koin `CR2032` terukur `≥ 3,0 V`.                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Ganti baterai `CR2032` setiap 2–3 tahun; sinkronisasi otomatis via `AT+CCLK?` atau perintah _downlink_ `SYNC_RTC`.                                   |
| **PSU `5 V / 6 A` + `C1/C2`**    | Menyuplai daya DC teregulasi untuk seluruh rangkaian kontrol dan lonjakan arus modem.                           | • **Ukur polaritas dan tegangan dengan multimeter `20 V DC` sebelum menyambungkan ke PCB** (wajib `+5,0` s.d. `+5,2 V`, tidak minus!).<br>• Tes _continuity_ (_buzzer_) memastikan `+5 V` dan `GND` tidak short.                                                                                                                                                                                                                                                                                                                                                              | Cek fisik Elco `C1` secara visual (pastikan tidak menggelembung/bocor) dan ukur ulang tegangan output tiap jadwal pemeliharaan gardu.                |

---

## 4. Pemetaan Lengkap Seluruh Pin PCB KiCad (`J1`–`J11`), Visual, & Usulan Revisi

### 4.1 Tabel Master Pemetaan Seluruh Konektor & Pin PCB (`DesainPCB.kicad_pcb`)

|       Ref        | Fungsi Konektor                      |    No. Pin    | Net / Jalur                         | Terhubung Ke                                 | Catatan Teknis Wajib                                                                                                                  |
| :--------------: | :----------------------------------- | :-----------: | :---------------------------------- | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
|     **`J5`**     | **ESP32 Sisi Kiri** _(19-Pin)_       |      `1`      | `+3.3V`                             | Rel `+3.3V` (`R1, R2, J1, J7, J8, J10, J11`) | Sumber daya sensor I2C & RTC (`PWR_FLAG`)                                                                                             |
|                  |                                      |     `11`      | `MODEM_TX`                          | `J2 Pin 4` (`RX` Modem)                      | `GPIO 27` (`TX1` ESP32 $\to$ `RX` Modem, _crossover_)                                                                                 |
|                  |                                      |     `12`      | `MODEM_RX`                          | `J2 Pin 3` (`TX` Modem)                      | `GPIO 14` (`RX1` ESP32 $\leftarrow$ `TX` Modem, _crossover_)                                                                          |
|                  |                                      |     `13`      | `MODEM_PEN`                         | `J2 Pin 5` (`PEN` Modem)                     | `GPIO 12` (_Strapping Pin_ — dilarang pull-up eksternal!)                                                                             |
|                  |                                      |     `19`      | `+5V`                               | Rel `+5V` (`J9, C1, C2, J2`)                 | Jalur telah dirapikan lurus ke atas menjauhi Pin 18 (`0 Error DRC`)                                                                   |
|                  |                                      | `2–10, 14–18` | `NC`                                | Tidak terhubung (`X`)                        | Kosong; Pin 18 (`CMD`) rawan korslet bila solderan Pin 19 meleber                                                                     |
|     **`J6`**     | **ESP32 Sisi Kanan** _(19-Pin)_      |      `1`      | `GND`                               | Rel `GND` bersama                            | Wajib _common ground_ dengan PSU, Modem, MAX485, & Sensor                                                                             |
|                  |                                      |      `3`      | `I2C_SCL`                           | `J1, J7, J8, J11, R1`                        | `GPIO 22` (`SCL`) — letaknya bersebelahan dengan Pin 4 (`TX0`)                                                                        |
|                  |                                      |      `6`      | `I2C_SDA`                           | `J1, J7, J8, J11, R2`                        | `GPIO 21` (`SDA`) — letaknya bersebelahan dengan Pin 5 (`RX0`)                                                                        |
|                  |                                      |     `11`      | `RS485_TX`                          | `J3 Pin 4` (`DI` MAX485)                     | `GPIO 17` (`TX2` ESP32 $\to$ `DI` MAX485)                                                                                             |
|                  |                                      |     `12`      | `RS485_RX`                          | `J3 Pin 1` (`RO` MAX485)                     | `GPIO 16` (`RX2` ESP32 $\leftarrow$ `RO` MAX485)                                                                                      |
|                  |                                      |     `13`      | `RS485_DE_RE`                       | `J3 Pin 2 & 3` (`DE/RE`)                     | `GPIO 4` (mengontrol arah kirim/terima _half-duplex_ RS-485)                                                                          |
|                  |                                      |    `4, 5`     | `TX0, RX0`                          | `NC` (USB Serial `UART0`)                    | **KRUSIAL:** Jaga sela Pin 4 & 5 bersih dari timah agar tidak _loopback_!                                                             |
|     **`J2`**     | **Header Modem 4G** _(7-Pin)_        |      `1`      | `+5V`                               | `VIN` Modem                                  | Suplai utama `5 V` dari PSU `5 V / 6 A` lewat `C1/C2`                                                                                 |
|                  |                                      |      `2`      | `GND`                               | `GND` Modem                                  | Ground bersama                                                                                                                        |
|                  |                                      |      `3`      | `MODEM_RX`                          | `TX` Modem $\to$ `J5 Pin 12`                 | Jalur data keluar dari modem ke `RX1 (GPIO 14)` ESP32                                                                                 |
|                  |                                      |      `4`      | `MODEM_TX`                          | `RX` Modem $\leftarrow$ `J5 Pin 11`          | Jalur data masuk ke modem dari `TX1 (GPIO 27)` ESP32                                                                                  |
|                  |                                      |      `5`      | `MODEM_PEN`                         | `PEN` Modem $\leftarrow$ `J5 Pin 13`         | Aktif `HIGH` `2,5` detik untuk bangun/restart modem                                                                                   |
|                  |                                      |    `6, 7`     | `NC`                                | `NET`, `PWK`                                 | Kosongkan; **dilarang jumper permanen Pin 7 (`PWK`) ke `GND`!**                                                                       |
|     **`J3`**     | **MAX485 Sisi TTL** _(4-Pin)_        |      `1`      | `RS485_RX`                          | `RO` MAX485 $\to$ `J6 Pin 12`                | Receiver Output ke `GPIO 16`                                                                                                          |
|                  |                                      |    `2, 3`     | `RS485_DE_RE`                       | `RE & DE` (dikopel) $\to$ `J6 Pin 13`        | Dikendalikan `GPIO 4` (`preTransmission` / `postTransmission`)                                                                        |
|                  |                                      |      `4`      | `RS485_TX`                          | `DI` MAX485 $\leftarrow$ `J6 Pin 11`         | Driver Input dari `GPIO 17`                                                                                                           |
|    **`J10`**     | **MAX485 Sisi Power/Bus** _(4-Pin)_  |      `1`      | `+3.3V`                             | `VCC` MAX485 _(cek modul)_                   | **Catatan:** Jika pakai modul `MAX485` murni `5 V`, pastikan suplai sesuai datasheet (`SP3485`/`MAX3485` = `3,3 V`; `MAX485` = `5 V`) |
|                  |                                      |      `4`      | `GND`                               | `GND` MAX485                                 | Ground bersama                                                                                                                        |
|    **`J11`**     | **Modul RTC `DS3231`** _(4-Pin)_     | `1, 2, 3, 4`  | `SCL, SDA, +3.3V, GND`              | Bus I2C & rel `3,3 V`                        | Alamat `0x68` (RTC) & `0x57` (EEPROM AT24C32)                                                                                         |
| **`J1, J7, J8`** | **Sensor IR `R, S, T`** _(3× 4-Pin)_ | `1, 2, 3, 4`  | `+3.3V, GND, SCL, SDA`              | Bus I2C paralel                              | `J1 = 0x5A (R)`, `J7 = 0x5B (S)`, `J8 = 0x5C (T)`                                                                                     |
|     **`J9`**     | **Terminal Blok PSU** _(2-Pin)_      |    `1, 2`     | `+5V`, `GND`                        | Output `PSU 5 V / 6 A`                       | **Cek polaritas `+` dan `-` sebelum menyalakan listrik!**                                                                             |
|   **`R1, R2`**   | **Resistor Pull-Up I2C**             |       —       | `+3.3V` $\leftrightarrow$ `SCL/SDA` | `4,7 kΩ` (¼ W)                               | Menjaga _rise-time_ bus I2C multi-drop                                                                                                |
|   **`C1, C2`**   | **Kapasitor Daya Modem**             |       —       | `+5V` $\leftrightarrow$ `GND`       | `C1 = 100 µF/25V`, `C2 = 100 nF (104)`       | _Bulk reservoir_ `2 A` + _decoupling_ derau frekuensi tinggi                                                                          |

### 4.2 Dokumentasi Visual Skematik, Layout PCB, Pengawatan Gardu, & Fisik

![Skematik KiCad GAPIN](./Docs/Blueprint_Assets/skematik_kicad_gapin.png)
_Gambar 4.1 Skematik Resmi PCB Controller GAPIN pada KiCad (`J1`–`J11`, `R1/R2`, `C1/C2`)._

![Wiring Schematic Awal](./Docs/Image/Wiring_Schematic.png)
_Gambar 4.2 Diagram Pengawatan Skematik Konseptual Node GAPIN._

![Layout PCB 2D](./Docs/Blueprint_Assets/pcb_layout_2d.png)
_Gambar 4.3 Layout PCB 2-Layer KiCad Tampak 2D (`F.Cu` Merah, `B.Cu` Biru — `0 Error DRC`)._

![Layout PCB 3D](./Docs/Blueprint_Assets/pcb_layout_3d.png)
_Gambar 4.4 Visualisasi 3D PCB Controller GAPIN._

![Skema Pengawatan FORT FCN300 ke PHB-TR](./Docs/Blueprint_Assets/fort_fcn300_full_wiring_diagram.png)
_Gambar 4.5 Skema Pengawatan Lengkap Power Meter `FORT FCN300` ke Busbar PHB-TR, CT Sekunder, 220 VAC, dan RS-485 `MAX485`._

![Diagram Panel PHB-TR](./Docs/Blueprint_Assets/diagram_phb_tr.jpg)
_Gambar 4.6 Ilustrasi Titik Pemasangan Sensor & CT pada Panel PHB-TR Gardu Distribusi._

![Fisik KWH Depan](./Docs/Blueprint_Assets/kwh_fort_depan.jpg)
![Fisik KWH Belakang](./Docs/Blueprint_Assets/kwh_fort_belakang.jpg)
_Gambar 4.7 Fisik Power Meter `FORT FCN300` (Atas: Tampak Depan; Bawah: Terminal Belakang)._

![Evolusi Project Board](./Docs/Blueprint_Assets/percobaan_projectboard.jpg)
_Gambar 4.8 Tahap Purwarupa Awal pada Project Board._

![PCB Etsa Depan](./Docs/Blueprint_Assets/pcb_etsa_depan.jpg)
![PCB Etsa Belakang](./Docs/Blueprint_Assets/pcb_etsa_belakang.jpg)
![Perbaikan Jalur PCB](./Docs/Blueprint_Assets/pcb_perbaikan_jalur.jpg)
_Gambar 4.9 Dokumentasi PCB Etsa 2-Layer Non-PTH & Upaya Modifikasi Jalur (Alasan Migrasi ke PCB Bolong & Rekomendasi Cetak Pabrik PTH)._

![Pengukuran Multimeter](./Docs/Blueprint_Assets/pengukuran_multimeter.jpg)
_Gambar 4.10 Verifikasi Tegangan Rel Masukan Daya Modem (`+4,80 V` DC via USB; `+5,20 V` via PSU)._

### 4.3 Perbandingan 2 Opsi Produksi PCB & Usulan Revisi Masa Depan

| Aspek          | Opsi A: Cetak Pabrik 2-Layer PTH _(Direkomendasikan)_                                                                                                                                                                                                              | Opsi B: _Redesign_ 1-Layer Etsa Manual                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Keuntungan** | • Harga pabrik 2-layer sama dengan 1-layer.<br>• Lubang **PTH** & **Solder Mask** mencegah timah tidak tembus dan korslet.<br>• Layer bawah (`B.Cu`) bisa menjadi **Ground Plane** peredam EMI trafo `20 kV`.<br>• Jalur `5 V` (`2 A`) lebar tanpa kabel _jumper_. | • Dapat dibuat cepat secara mandiri di bengkel/lab tanpa menunggu pengiriman pabrik.<br>• Pelacakan jalur visual lebih sederhana karena seluruh tembaga hanya di sisi bawah (`B.Cu`).               |
| **Kerugian**   | • Butuh waktu pengiriman dari vendor (JLCPCB / PCBWay / lokal).<br>• Perlu ekspor ulang berkas `Gerber_GAPIN/` setelah perbaikan DRC terakhir.                                                                                                                     | • Tanpa _Ground Plane_ $\to$ lebih rentan derau EMI gardu.<br>• Butuh perancangan ulang jalur & beberapa kawat _jumper_ atas.<br>• Tanpa _solder mask_, jalur mudah terkelupas jika disolder ulang. |

**Usulan Skema Revisi PCB Masa Depan (Rev 3):**

1. Tambahkan **Dioda Schottky seri (`SS54` / `5 A`)** atau **P-Channel MOSFET** pada `J9` sebagai **proteksi _reverse polarity_** agar insiden PSU terbalik tidak bisa lagi merusak kapasitor/modem.
2. Tambahkan **TVS Diode `5,8 V`** pada rel `+5 V` dan **MOV `275 VAC`** di sisi input AC PSU untuk proteksi surja petir.
3. Tambahkan **Push-Button _momentary_** pada `J2 Pin 7 (PWK)` $\to$ `GND` serta **LED indikator daya `5 V` & `3,3 V`** + _test point_ untuk memudahkan inspeksi teknisi di lapangan.

---

## 5. Deep-Dive RS-485 Modbus RTU, Masalah Serial, & Cara Cek Serial

### 5.1 Pemisahan 3 Port Serial (UART) pada ESP32

Kesalahan paling umum saat _debugging_ GAPIN adalah tertukarnya 3 port serial mandiri ESP32:

1. **`UART0` (`Serial` — `TX0 / GPIO 1` & `RX0 / GPIO 3`):** Khusus komunikasi **USB ke Laptop (Serial Monitor `115200 bps`)**. Letak fisiknya persis di antara `GPIO 22 (SCL)` dan `GPIO 21 (SDA)`.
2. **`UART1` (`Serial1` — `RX1 / GPIO 14` & `TX1 / GPIO 27`):** Khusus komunikasi **AT Command ke Modem `A7670C` (`115200 bps`)**.
3. **`UART2` (`Serial2` — `RX2 / GPIO 16`, `TX2 / GPIO 17`, `DE/RE / GPIO 4`):** Khusus komunikasi **Modbus RTU ke `FORT FCN300` via `MAX485` (`9600 bps`, 8-N-1, Slave ID `1`)**.

### 5.2 Akar Masalah RS-485 Gagal Baca (`Error 0xE2`) & _Serial Loopback_

- **Kenapa RS-485 Gagal Baca / Mengeluarkan Kode Error `0xE2` (_Response Timeout_)?**
  1. **Polaritas `A` dan `B` Terbalik:** Pin `58 (A)` `FORT FCN300` wajib ke `A` `MAX485`, dan Pin `59 (B)` wajib ke `B` `MAX485`. Jika terbalik, tidak merusak hardware tetapi komunikasi mati total (`0xE2`).
  2. **Pengaturan Menu `FORT FCN300` Tidak Cocok:** Jika meter masih disetel selain `Baud = 9600`, `Parity = None`, atau `Slave ID = 1`, ESP32 akan selalu _timeout_.
  3. **Pin `DE/RE` (`GPIO 4`) Tidak Terkopel / Kendor:** `MAX485` bekerja _half-duplex_; `main.cpp` memanggil `preTransmission()` (`GPIO 4 = HIGH` saat kirim) dan `postTransmission()` (`GPIO 4 = LOW` saat terima). Jika `GPIO 4` putus, balasan meter tidak pernah masuk ke `RO`.
  4. **Derau Induksi (EMI) Tanpa Kabel STP:** Di dekat busbar berarus ratusan Ampere, kabel jumper biasa menangkap derau induksi sehingga _checksum_ CRC Modbus rusak (`Error 0xE3`).
- **Kenapa Terjadi _Serial Loopback_ (`[USER INPUT] load:0x4008...`) & _Task Watchdog Crash_?**
  - Jika sisa timah menyatukan kaki `TX0 (Pin 4)` dan `RX0 (Pin 5)` di antara `SCL/SDA`, teks _boot_ ESP32 memantul kembali ke `Serial.read()` dan memicu pemanggilan `sendATAndWaitFor()` terus-menerus hingga Watchdog `60` detik mereset CPU. Masalah ini sudah dimitigasi lewat filter perintah ketat di `main.cpp`, namun kebersihan fisik Pin 4 & 5 tetap wajib diperiksa.

### 5.3 SOP Cara Cek Kesehatan Serial & RS-485

1. **Cek `UART0` (USB Serial Monitor):** Buka PlatformIO Monitor (`115200 bps`). Pastikan tidak ada baris `[USER INPUT]` palsu saat _booting_ dan seluruh hasil scan I2C (`0x5A`, `0x5B`, `0x5C`, `0x68`) tampil bersih.
2. **Cek `UART1` (Modem):** Perhatikan log `AT+IPADDR`. Jika muncul IP `10.x.x.x`, koneksi `UART1` dan jalur `GPIO 12 -> PEN` terbukti 100% sehat. Ketik `AT+CSQ` di Serial Monitor untuk melihat kekuatan sinyal (`0–31`).
3. **Cek `UART2` (RS-485 ke `FORT FCN300`):**
   - Ukur tegangan DC antara terminal `A` dan `B` saat _idle_ (normalnya ada bias kecil beberapa ratus mV).
   - Perhatikan nilai parameter `mb` pada _payload_ JSON / halaman `/hardware`: **`0x00` = Sukses**, **`0xE2` = Timeout** (cek kabel `A/B`, _swap_ sementara, cek menu _baudrate_ `9600` & Slave ID `1` pada `FORT FCN300`, dan pastikan meter sudah menyala `220 V AC`).

---

## 6. Bedah Rinci Kode Perangkat Lunak

### 6.1 Firmware ESP32 (`Code/Firmware/src/main.cpp` — `1.028` Baris, C++ PlatformIO)

- **Konfigurasi Pin & Register:** Pin didefinisikan pada baris 15–35; alamat register Holding `FORT FCN300` pada baris 40–43 (`0x0042` = 6 reg Tegangan `VR/VS/VT`, `0x0056` = 6 reg Arus `IR/IS/IT`, `0x006C` = 2 reg Daya Aktif, `0x0078` = 2 reg Frekuensi).
- **Driver & Utilitas:** `setDS3231Time()` / `readDS3231Epoch()` (driver native I2C `0x68`), `sendAT()` / `sendATAndWaitFor()` / `sendPingA7670()` (seluruhnya memanggil `esp_task_wdt_reset()`), `powerOnModemIfNeeded()` & `hardPowerCycleModem()` (pulsa `HIGH` `2.500 ms` ke `GPIO 12`).
- **Watchdog 4-Lapis (_Self-Healing_):**
  1. _Lapis 1:_ Auto-check `AT+NETOPEN?` sebelum `publishMQTT()`.
  2. _Lapis 2:_ Reset stack MQTT (`AT+CMQTTDISC` $\to$ `STOP` $\to$ `START`) setelah 3× gagal.
  3. _Lapis 3:_ `hardPowerCycleModem()` via `GPIO 12` jika `> 120` detik tanpa _publish_ sukses.
  4. _Lapis 4:_ _Hardware Task Watchdog_ ESP32 (`60` detik).
- **Kontrak Data (_Payload JSON Short-Key_ — Topik `gapin/gardu/G01/telemetry`):**
  ```json
  {
    "id": "G01",
    "vr": 225.8,
    "vs": 227.0,
    "vt": 229.0,
    "ir": 55.0,
    "is": 54.0,
    "it": 58.0,
    "p": 36.5,
    "f": 50.0,
    "tr": 24.1,
    "ts_t": 24.1,
    "tt": 23.9,
    "amb": 24.5,
    "mb": 0,
    "csq": 24,
    "tx_kb": 120
  }
  ```
- **Remote _Downlink_ (`gapin/gardu/G01/cmd`):** Mendukung perintah jarak jauh `RESTART`/`REBOOT`, `SYNC_RTC`, dan `RESET_QUOTA` / `SET_QUOTA:<MB>`.
- **Mode _4G-Primary_ + _Strict Wi-Fi Fallback_ + _Auto-Promote_ 5 Menit:**
  - **Prioritas Mutlak 4G LTE:** Saat _boot_, `main.cpp` selalu mencoba menyalakan dan memverifikasi modem `A7670C` terlebih dahulu (`PWK` $\to$ `AT` $\to$ `AT+CPIN?` $\to$ `AT+CSQ`).
  - **_Gate_ Ketat Sebelum Fallback:** Wi-Fi fallback (`WiFiClientSecure` + `PubSubClient` port `8883`) **hanya aktif** jika saat _boot_ modem tidak merespon `AT`, kartu SIM tidak `READY`, atau `CSQ=0` disertai gagal MQTT; atau saat _runtime_ modem gagal pulih setelah **2× siklus penuh `hardPowerCycleModem()`**.
  - **_Anti-Lock-In_ (`tryPromoteModemFromFallback()`):** Selama di mode Wi-Fi fallback, setiap **5 menit** (`300.000 ms`) ESP32 otomatis menguji `Serial1` (termasuk 1× pulsa `PWK`). Begitu teknisi memasang modem baru yang sehat + SIM `READY`, ESP32 otomatis memutus Wi-Fi (`WIFI_OFF`) dan kembali ke **Mode Utama 4G LTE**.
  - **Kredensial Firmware (`secrets.h`):** Seluruh kredensial MQTT & Wi-Fi fallback dipisah ke `Code/Firmware/include/secrets.h` (*gitignored*) dengan template di [`Code/Firmware/include/secrets.h.example`](./Code/Firmware/include/secrets.h.example).

### 6.2 Backend Server (`Code/backend/` — Node.js Express, Port `5000`)

- **`server.js` (`359` baris):** Menjalankan Express API (`/api/health`, `/api/telemetry/latest`, `/api/telemetry/history`, `/api/sim/quota`, `/api/auth/google/login`, `/api/auth/google/status`).
- **`mqttCollector.js` (`116` baris):** Berlangganan `gapin/gardu/+/telemetry`, membersihkan `nan` $\to$ `null`, menghitung _NEMA Unbalance %_, _Anomaly Score_ (`0,05` normal; `0,45` bila suhu $\ge 55^\circ\text{C}$ atau unbalance $> 10\%$; `0,85` bila $\ge 70^\circ\text{C}$ atau $> 20\%$), dan _Health Index_ (`96`/`82`/`65`).
- **`db.js` (`185` baris):** Konektor ganda — otomatis memakai **SQLite** (`data/gapin_telemetry.db`) secara lokal, dan langsung beralih ke **PostgreSQL / TimescaleDB** bila `USE_POSTGRES=true` di `.env`.
- **`gdriveSync.js` (`205` baris):** Mengunggah cadangan _time-series_ ke folder Google Drive PLN via OAuth2 dengan proteksi _token expired_ (`invalid_grant` $\to$ HTTP `401` tanpa crash).
- **Keamanan & Setup `.env`:** Seluruh kredensial rahasia sudah dipisahkan dari kode sumber ke 3 berkas lokal yang di-ignore Git: `Code/Firmware/include/secrets.h`, `Code/backend/.env`, dan `Code/webapp/.env.local`. Pengguna/tim penerus wajib menyalin ketiga berkas `.example` terkait dan mengisinya sesuai tutorial pada **Sub-bab 6.6** di bawah.

![Terminal Backend](./Docs/Blueprint_Assets/terminal_backend.png)
_Gambar 6.1 Eksekusi Peladen Backend Node.js (`port 5000`), SQLite, dan Google Drive OAuth2._

### 6.3 Webapp Dashboard (`Code/webapp/` — Next.js 16 + TypeScript, Port `3000`)

- **State & Koneksi (`src/context/TelemetryContext.tsx` — `428` baris):** Terhubung langsung ke EMQX via `WSS (:8084)`, menarik riwayat SQLite tiap `3` detik, menyediakan cadangan `mockData.ts`, serta _liveness watchdog_ `30` detik (`ONLINE`/`OFFLINE`).
- **Rumus Teknik (`src/lib/electricalFormulas.ts` — `216` baris):** Menghitung _NEMA Voltage & Current Unbalance_ (`VUR`/`CUR`), _Transformer Aging_ (`IEEE C57.91`), serta arus kawat netral Kirchhoff $I_N = \sqrt{I_R^2 + I_S^2 + I_T^2 - (I_R I_S + I_S I_T + I_T I_R)}$.
- **Generator Laporan (`src/lib/reportGenerator.ts` — `241` baris):** `exportTelemetryCSV()` (16 kolom siap buka di Excel) dan `exportDailyShiftReportPDF()` (PDF A4 kop resmi PLN via `jsPDF` + `jspdf-autotable`).

![Dashboard Utama](./Docs/Blueprint_Assets/ui_dashboard_utama.jpg)
![Peta GIS](./Docs/Blueprint_Assets/ui_peta_gis.jpg)
![Alert Center](./Docs/Blueprint_Assets/ui_alert_center.jpg)
![Diagnosa Hardware](./Docs/Blueprint_Assets/ui_diagnosa_hardware.jpg)
![Kalkulasi dan Aging](./Docs/Blueprint_Assets/ui_kalkulasi_aging.jpg)
![Pusat Laporan](./Docs/Blueprint_Assets/ui_pusat_laporan.jpg)
![Hasil Ekspor CSV](./Docs/Blueprint_Assets/hasil_ekspor_csv.png)
![Hasil Laporan PDF](./Docs/Blueprint_Assets/hasil_laporan_pdf.png)
_Gambar 6.2 Seluruh 6 Halaman Webapp GAPIN beserta Bukti Output Ekspor CSV (Excel) dan PDF Laporan Shift._

### 6.4 Aplikasi Mobile Android (`Code/aplikasi/` — Kotlin Jetpack Compose, API 34)

Terdiri dari **10 berkas Kotlin** di `app/src/main/java/com/pln/gapin/`:

- **`data/GapinModels.kt` & `data/GapinViewModel.kt`:** Model data gardu, telemetri 3-fasa, suhu busbar, serta state reaktif (_Demo Mode_ bawaan).
- **`ui/MainActivity.kt` & `ui/theme/{Color.kt, Theme.kt}`:** Tema korporat terang PLN (_Bright PLN Corporate Light Theme_) dengan 4 tab navigasi (`Ringkasan`, `3-Fasa`, `ML & Thermal`, `Hardware`).
- **`ui/components/{HeaderPanel.kt, PhaseCards.kt, ThermalCards.kt, MLTab.kt, NodeTab.kt}`:** Komponen modular kartu fasa R/S/T, suhu kabel `TH-01`–`TH-03`, analitik ML, dan diagnostik node.
- **Cara Integrasi ke Produksi:** Buka `Code/aplikasi` di Android Studio (pilih **`Use JVM 21`** saat dialog Gradle muncul), tambahkan klien HTTP (`Retrofit`/`Ktor`) atau klien MQTT (`Paho`) pada `GapinViewModel.kt` mengarah ke alamat server _backend_ produksi (`port 5000`) untuk menonaktifkan _Demo Mode_.

![GAPIN SCADA Mobile Android](./Docs/Blueprint_Assets/ui_android_mobile.jpg)
_Gambar 6.3 Purwarupa Aplikasi Android `GAPIN SCADA Mobile` Berjalan pada Perangkat Fisik `Samsung SM-A235F (API 34)`._

### 6.5 Panduan Ekspansi Multi-Gardu (`G01` $\to$ `G02..G10`)

1. **Firmware (`main.cpp`):** Ubah topik `MQTT_TOPIC_DATA`, `MQTT_TOPIC_ALRT`, dan `MQTT_TOPIC_CMD` dari `G01` ke `G02` (dan seterusnya); _Client ID_ sudah otomatis unik berbasis alamat MAC chip ESP32 (`GAPIN_<MAC>`).
2. **Backend (`mqttCollector.js`):** Sudah menggunakan _wildcard_ `gapin/gardu/+/telemetry` — otomatis mengenali dan menyimpan gardu baru tanpa ubah kode!
3. **Webapp & Android:** Tambahkan entri metadata gardu baru (nama, ULP, koordinat GIS, rasio CT) pada `GARDU_LIST` di `Code/webapp/src/lib/mockData.ts` dan `GapinModels.kt`.

### 6.6 Tutorial Setup EMQX Cloud Console & OAuth2 Google Drive

Karena repositori ini tidak menyimpan kredensial produksi, ikuti langkah berikut saat menyiapkan sistem dari awal (*fresh clone*) atau saat mengganti akun/kredensial:

#### A. Setup Broker MQTT di EMQX Cloud Console
1. Buka **[EMQX Cloud Console](https://cloud-intl.emqx.com/)** lalu login atau daftar akun baru.
2. Buat *Project* baru (misal `GAPIN`) dan pilih **New Deployment $\to$ EMQX Broker - Serverless** (region terdekat: `Asia-Pacific`, kuota gratis 1 GB trafik/bulan & 1.000 sesi).
3. Catat informasi koneksi pada halaman **Deployment Overview**:
   - **Address / Host:** misal `xxxxxxxx.ala.asia-southeast1.emqxsl.com`
   - **MQTT over TLS Port:** `8883` (dipakai Firmware ESP32 & Backend Node.js)
   - **WebSocket over TLS Port (WSS):** `8084` (dipakai Web Dashboard Next.js)
4. Buka menu **Access Control $\to$ Authentication**, lalu klik **+ Add** untuk membuat username/password MQTT (misal `pln_gardu_node` + password kuat).
5. *(Catatan Penting)* Jika deployment Serverless lama tidak menerima trafik, EMQX otomatis mengubah statusnya menjadi **`Stopped`**. Klik deployment tersebut lalu tekan **Start / Resume** hingga statusnya **`Running`** sebelum menyalakan perangkat.
6. Masukkan Host, Port, Username, dan Password ke 3 berkas konfigurasi lokal (*gitignored*):
   - [`Code/Firmware/include/secrets.h.example`](./Code/Firmware/include/secrets.h.example) $\to$ salin jadi `secrets.h`
   - [`Code/backend/.env.example`](./Code/backend/.env.example) $\to$ salin jadi `.env`
   - [`Code/webapp/.env.example`](./Code/webapp/.env.example) $\to$ salin jadi `.env.local`

#### B. Setup OAuth2 Google Drive (Backup Snapshot Otomatis)
1. Buka **[Google Cloud Console](https://console.cloud.google.com/)**, buat *Project* baru, lalu aktifkan **Google Drive API** di menu *APIs & Services $\to$ Library*.
2. Masuk ke *APIs & Services $\to$ OAuth consent screen*, pilih **External**, isi nama aplikasi, dan tambahkan email akun Google Anda pada daftar **Test Users**.
3. Masuk ke *Credentials $\to$ Create Credentials $\to$ OAuth client ID* (tipe **Web application**), lalu isi *Authorized redirect URI* dengan:
   `http://localhost:5000/api/auth/google/callback`
4. Salin `Client ID`, `Client Secret`, dan **Folder ID** tujuan Google Drive (ambil dari URL folder Drive: `drive.google.com/drive/folders/<FOLDER_ID>`) ke `Code/backend/.env`.
5. Jalankan backend (`cd Code/backend && npm start`), lalu buka browser ke `http://localhost:5000/api/auth/google/login` untuk login akun Google. Token akan otomatis tersimpan di `Code/backend/data/gdrive_tokens.json` (*gitignored*).
6. Jika token kedaluwarsa (`invalid_grant` / HTTP `401`), cukup buka ulang `/api/auth/google/login` untuk memperbarui otorisasi.

---

## 7. BOM Belanja Lanjutan, Daftar Jebakan Fatal, SOP Eksekusi, & Roadmap 4 Pilar

### 7.1 Daftar Penggantian & Pembelian Komponen (_Bill of Materials_ Lanjutan)

| No  | Nama Komponen                                   | Spesifikasi Teknis                                                       | Status              | Estimasi Harga (Rp) |
| :-: | :---------------------------------------------- | :----------------------------------------------------------------------- | :------------------ | :-----------------: |
|  1  | **Modem 4G LTE** _(jika uji isolasi mati)_      | `FS-MCore-A7670C V1.2` (7-pin, identik) + Antena eksternal 4G SMA/IPEX   | Perlu Uji Isolasi   |    `[isi harga]`    |
|  2  | **Kartu SIM M2M / IoT**                         | Telkomsel 4G LTE (APN `internet` / M2M, kuota aktif)                     | Wajib Beli          |    `[isi harga]`    |
|  3  | **Box Panel Outdoor**                           | Standar **IP65** + _DIN Rail_ + _Cable Gland_                            | Wajib Beli          |    `[isi harga]`    |
|  4  | **Proteksi Listrik Panel**                      | 1× MCB `2 A`, 3× _Fuse Holder & Fuse_ `2 A`, 1× SPD/MOV `275 VAC`        | Wajib Beli          |    `[isi harga]`    |
|  5  | **Kabel Data RS-485**                           | Kabel **STP** (_Shielded Twisted Pair_, misal Belden 9841)               | Wajib Beli          |    `[isi harga]`    |
|  6  | **Aksesori Sensor IR**                          | Kabel _shielded_ + _bracket_ dudukan tahan panas + isolasi _matte_ hitam | Wajib Beli          |    `[isi harga]`    |
|  7  | **Cetak PCB Rev 2** _(Opsi A)_                  | Pabrikasi **2-Layer PTH + Solder Mask** (JLCPCB / PCBWay / lokal)        | Opsional/Disarankan |    `[isi harga]`    |
|  8  | **Adaptor DIN-Rail** _(opsional pengganti PSU)_ | MeanWell HDR-30-5 / HDR-60-5 (`5 V / ≥ 3 A` teregulasi)                  | Opsional            |    `[isi harga]`    |
|  9  | **Komponen Cadangan**                           | Elco `100 µF / 25 V`, Keramik `100 nF (104)`, `R 4,7 kΩ`, modul `MAX485` | Cadangan            |    `[isi harga]`    |

### 7.2 Ringkasan 6 Jebakan Fatal (Jangan Diulangi!)

1. **Jangan pasang PSU sebelum cek polaritas `+5,0–5,2 V` di multimeter `20 V DC`** (polaritas terbalik merusak PSU & Elco `C1`).
2. **Jangan nyalakan modem `A7670C` tanpa antena eksternal terpasang** (risiko merusak _Power Amplifier_ RF).
3. **Jangan jumper permanen Pin 7 (`PWK`) ke `GND` `> 12` detik** (memicu _forced shutdown_).
4. **Jangan mengira modem mati hanya karena LED biru `N` tampak padam** (saat _connected_ hanya berkedip `64 ms` per `2–3` detik; patokan sah adalah `AT+IPADDR`).
5. **Jangan biarkan timah menyentuh sela Pin `TX0`–`RX0` ESP32** (memicu _serial loopback_) dan **jangan tambah pull-up eksternal di `GPIO 12`**.
6. **Jangan lupa ubah alamat EEPROM `MLX90614` baru dari `0x5A` ke `0x5B`/`0x5C`** sebelum dipasang paralel di bus I2C.

### 7.3 SOP Eksekusi Lanjutan & Roadmap 4 Pilar

1. **Tahap 1 (Hardware Bench):** Uji isolasi modem langsung di `PSU 5 V / 6 A` (`+5,20 V`), verifikasi sensor ke-3 (`0x5C`), dan uji baca register `FORT FCN300` via RS-485 (`mb = 0x00`).
2. **Tahap 2 (Pilar 2 — Pelaporan Excel `.xlsx`):** Kembangkan generator `.xlsx` 4-sheet rekonsiliasi trafo vs billman pada `Code/backend` / `/laporan` melengkapi ekspor `.csv` & `.pdf` yang sudah aktif.
3. **Tahap 3 (Pilar 3 — Hosting Mandiri):** _Deploy_ `Code/backend` + `PostgreSQL/TimescaleDB` + `Code/webapp` pada Mini PC / VPS internal PLN UP3 Mojokerto (lepas dari laptop).
4. **Tahap 4 (Pilar 4 — Integrasi Android & Pemasangan Gardu):** Sambungkan `Code/aplikasi` ke server produksi, cetak PCB Rev 2 PTH, lalu pasang di panel PHB-TR gardu target sesuai SOP K3 PLN.

---

## 8. Panduan Teknis Pengembangan Lanjutan (Yang Perlu Diselesaikan Tim PLN)

Bab ini menjadi peta kerja praktis bagi tim penerus PT PLN (Persero) UP3 Mojokerto untuk menyelesaikan proyek GAPIN dari tahap *Pre-Deployment (Bench Verified)* menuju operasional penuh di gardu distribusi.

### 8.1 Peta Pekerjaan Tersisa (*Handover Backlog*)

| Domain | Status Terakhir | Pekerjaan yang Harus Dilanjutkan | Target Berkas / Lokasi |
| :--- | :--- | :--- | :--- |
| **Hardware Modem & 3-Fasa** | Modem `A7670C` terindikasi mati (`PWK 0,07 V`); uji meja baru 1 fasa | Uji isolasi / ganti modem `FS-MCore-A7670C V1.2`, pasang kartu SIM aktif, uji baca 3-fasa penuh + CT di panel gardu | `DesainPCB/` & panel PHB-TR |
| **Desain PCB 1-Layer (Opsional)** | PCB 2-Layer sudah **0 DRC Error** (`Gerber_GAPIN_Production_Ready.zip`) | Jika PLN ingin mencetak mandiri dengan metode etsa kimia tanpa pabrik, buat varian layout 1-layer + jumper kawat di folder terpisah | `DesainPCB/1Layer/` *(baru)* |
| **Pilar 2 — Ekspor Excel `.xlsx`** | Saat ini baru tersedia ekspor `.csv` dan `.pdf` kop PLN | Tambah ekspor `.xlsx` 4-sheet + rekonsiliasi susut trafo vs data Billman ULP | `Code/webapp/src/lib/reportGenerator.ts` & `src/app/laporan/page.tsx` |
| **Pilar 3 — Server Mandiri 24/7** | Backend & Webapp masih dijalankan manual di laptop (`localhost`) | *Deploy* ke Mini PC / VPS PLN dengan **PM2**, aktifkan **PostgreSQL**, dan ekstrak URL API `localhost:5000` ke env | `Code/backend/db.js` & `Code/webapp/src/context/TelemetryContext.tsx` |
| **Pilar 4 — Android App Live** | Aplikasi Android masih berjalan pada *Demo Mode* (`startSimulationEngine`) | Ganti sumber data `GapinViewModel.kt` ke REST API Backend / MQTT Broker asli, lalu build `.apk` rilis | `Code/aplikasi/.../data/GapinViewModel.kt` |

---

### 8.2 Tutorial Pengembangan Hardware & Ekspansi Lapangan

#### A. Mengganti Modem & Menghidupkan Kembali Telemetri 4G
1. Uji modem `FS-MCore-A7670C` langsung ke `PSU 5 V / 6 A` dengan **antena 4G terpasang**. Jika LED `P` tetap padam, beli modul pengganti tipe yang sama (**`FS-MCore-A7670C V1.2`** 7-pin agar langsung cocok dengan header `J2` di PCB).
2. Pasang Nano-SIM Telkomsel aktif, isi `SECRET_MQTT_BROKER`, `SECRET_MQTT_USER`, `SECRET_MQTT_PASS` pada `Code/Firmware/include/secrets.h`, lalu nyalakan ESP32.
3. Firmware `main.cpp` **tidak perlu diubah** untuk kembali ke 4G: karena *4G-Primary* adalah mode bawaan, begitu modem sehat terpasang, ESP32 otomatis memprioritaskan 4G LTE (bahkan bila sebelumnya sedang berada di mode Wi-Fi Fallback, ia akan otomatis pindah kembali dalam maksimal 5 menit).

#### B. Pengawatan 3-Fasa Penuh & Kalibrasi Rasio CT di Gardu
1. Pastikan tegangan fasa `Ua (11)`, `Ub (12)`, `Uc (13)`, dan netral `Un (14)` pada terminal belakang `FORT FCN300` diproteksi *Fuse* `2 A`.
2. Sambungkan 3 buah CT (*Current Transformer*) fasa R, S, T ke terminal `4–9` (`Ia*/Ia`, `Ib*/Ib`, `Ic*/Ic`) sesuai polaritas `S1/S2`.
3. Sesuaikan rasio CT pada menu pengaturan `FORT FCN300` dan catat rasio tersebut di metadata Webapp (`Code/webapp/src/lib/mockData.ts`) agar kalkulasi beban & susut akurat.
4. Untuk pemasangan di **gardu ke-2, ke-3, dst. (`G02`, `G03`, ...)**:
   - Ubah konstanta topik di `Code/Firmware/src/main.cpp` (`MQTT_TOPIC_DATA`, `ALRT`, `CMD` dan `"id":"G01"` $\to$ `"G02"`).
   - Tambahkan entri gardu baru pada array `GARDU_LIST` di `Code/webapp/src/lib/mockData.ts` (isi `id`, `name`, `ulp`, koordinat `lat`/`lng`, `ctRatio`, dan `capacityKva`).

---

### 8.3 Tutorial Pilar 2: Menambah Ekspor Excel Multi-Sheet (`.xlsx`)

1. **Install library ExcelJS** di folder Webapp:
   ```powershell
   cd Code\webapp
   npm install exceljs
   ```
2. **Tambahkan fungsi generator di `Code/webapp/src/lib/reportGenerator.ts`:**
   - Buat fungsi `exportReconciliationXLSX(gardu, snapshot, historyData, billmanKwh)` yang menghasilkan 4 *worksheet*:
     1. **`Rekonsiliasi_Susut`:** Membandingkan total energi terukur trafo gardu (kWh) terhadap total pemakaian pelanggan dari data Billman ULP, lalu menghitung `Susut_kWh = kWh_Gardu - kWh_Billman` dan `Susut_Persen (%)`.
     2. **`Beban_WBP_LWBP`:** Pemisahan rata-rata beban puncak **WBP (`17:00–22:00`)** vs luar beban puncak **LWBP (`22:00–17:00`)**.
     3. **`Logbook_Shift`:** Mengambil data jurnal operator yang tersimpan di `localStorage` pada halaman `/laporan`.
     4. **`Raw_Telemetri`:** Seluruh baris *time-series* dari SQLite/PostgreSQL.
3. **Pasang tombol pemicu di `Code/webapp/src/app/laporan/page.tsx`:**
   - Tambahkan input angka sederhana *"Total kWh Billman ULP"* dan tombol **"Ekspor Excel (.xlsx)"** di sebelah tombol CSV & PDF yang sudah ada.

---

### 8.4 Tutorial Pilar 3: Deploy Backend & Webapp 24/7 ke Server / Mini PC / VPS PLN

#### A. Beralih dari SQLite ke PostgreSQL (Untuk Skala Banyak Gardu)
1. Install **PostgreSQL 15+** (atau TimescaleDB) pada server PLN/VPS, lalu buat database kosong bernama `gapin_db`.
2. Buka `Code/backend/.env`, tambahkan variabel berikut:
   ```env
   USE_POSTGRES=true
   POSTGRES_HOST=127.0.0.1
   POSTGRES_PORT=5432
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=password_postgres_anda
   POSTGRES_DB=gapin_db
   ```
3. Saat `node server.js` dijalankan, `Code/backend/db.js` **otomatis** beralih dari SQLite ke PostgreSQL dan membuat tabel `gardu_telemetry` beserta indeks `idx_gardu_ts`.

#### B. Agar Webapp Bisa Diakses dari Komputer Lain (Bukan Hanya `localhost`)
1. Pada `Code/webapp/src/context/TelemetryContext.tsx`, baris `fetch("http://localhost:5000/api/telemetry/history...")` saat ini masih menunjuk ke `localhost:5000`.
2. Ubah menjadi `const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";`, lalu isi `NEXT_PUBLIC_API_URL=http://<IP_SERVER_PLN>:5000` di `Code/webapp/.env.local`.

#### C. Menjalankan Otomatis 24/7 dengan PM2 (Anti-Mati saat Terminal Ditutup)
```powershell
npm install -g pm2

# 1. Jalankan Backend
cd Code\backend
npm install --production
pm2 start server.js --name gapin-backend

# 2. Build & Jalankan Webapp Mode Produksi
cd ..\webapp
npm install
npm run build
pm2 start npm --name gapin-webapp -- start

# 3. Simpan daftar proses agar otomatis jalan saat server restart
pm2 save
```

---

### 8.5 Tutorial Pilar 4: Menyambungkan Aplikasi Android ke Server Asli

1. Buka folder `Code/aplikasi` di **Android Studio** (pastikan Gradle JDK memakai **`JVM 21`**).
2. Tambahkan dependensi **OkHttp / Retrofit** (atau **Eclipse Paho Android MQTT**) di `Code/aplikasi/app/build.gradle.kts`.
3. Buka `Code/aplikasi/app/src/main/java/com/pln/gapin/data/GapinViewModel.kt`:
   - Matikan/hapus pemanggilan `startSimulationEngine()` pada blok `init { ... }`, dan ubah default `isSimulated = false`.
   - Buat coroutine *loop* setiap 5 detik yang memanggil `GET http://<IP_SERVER_PLN>:5000/api/telemetry/latest?gardu=G01`, mem-parsing JSON dengan `Gson`, lalu memperbarui `_uiState.update { ... }` dan memanggil `setMqttConnectionState(true)`.
4. Uji di perangkat Android fisik via USB Debugging, lalu generate APK melalui menu **Build $\to$ Build Bundle(s) / APK(s) $\to$ Build APK(s)**.
