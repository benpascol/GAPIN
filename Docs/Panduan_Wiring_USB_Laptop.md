# 💻 Panduan Rinci & Komprehensif Wiring Meja Kerja via Daya USB Laptop (GAPIN)

Dokumen ini adalah **buku panduan fisik resmi, paling lengkap, terstruktur, dan mendalam** untuk merakit seluruh sirkuit sistem GAPIN di atas *Project Board (Breadboard 830 Titik)* saat **hanya menggunakan 1 kabel USB Laptop** yang dicolokkan ke port Micro-USB ESP-32S.

> [!NOTE]
> **Kondisi Pengujian Meja (Bench Test):**
> 1. Sumber daya utama sistem adalah tegangan **5V DC dari port USB Laptop** yang masuk ke ESP-32S, kemudian ESP-32S membagikan tegangan 5V tersebut melalui pin `VIN / 5V` ke rel breadboard.
> 2. KWH Meter 3-Fasa Fort FCN3000 diuji di meja dengan beban 1-fasa (Fasa R menyala dengan tegangan ~220V dan arus beban, sedangkan Fasa S dan Fasa T bertegangan 0.0V / arus 0.0A).
> 3. Modul Jam RTC DS3231 saat ini belum tiba di meja kerja. Firmware GAPIN dirancang adaptif untuk mengambil waktu presisi dari tower BTS seluler Indosat (`AT+CCLK?`) atau internal ticker hingga modul fisik dipasang.
> 4. Modem 4G LTE SIMCom A7670C sudah teruji **100% HEALTHY** (IMEI `863110085104738`, Indosat Cisco Jasper M2M, Signal CSQ 26 / -61 dBm, Socket PDP `10.174.124.61`, MQTT Service Ready).

---

## 📖 DAFTAR ISI
1. [Prinsip Fisik Projectboard 830 Titik (Memahami Rel Daya vs Kolom Logika)](#1-prinsip-fisik-projectboard-830-titik-memahami-rel-daya-vs-kolom-logika)
2. [Pembedahan Tuntas: Konsep "Sebelum vs Sesudah" Kapasitor (Analogi Stopkontak Listrik)](#2-pembedahan-tuntas-konsep-sebelum-vs-sesudah-kapasitor-analogi-stopkontak-listrik)
3. [Analisis Konfigurasi Pemasangan Kapasitor C1 & C2 (Metode Pascol vs Metode Direct)](#3-analisis-konfigurasi-pemasangan-kapasitor-c1--c2-metode-pascol-vs-metode-direct)
4. [Konsep Jumper Common Ground: Rel Biru Atas ke Rel Biru Bawah](#4-konsep-jumper-common-ground-rel-biru-atas-ke-rel-biru-bawah)
5. [Pembedahan Tuntas: Resistor Pull-up R1 & R2 (4.7kΩ) pada Bus I2C Kolom 30 & 31](#5-pembedahan-tuntas-resistor-pull-up-r1--r2-47kω-pada-bus-i2c-kolom-30--31)
6. [Pembedahan Seluruh Pin Modul Lainnya (Modem, MAX485, IR Sensor, & RTC)](#6-pembedahan-seluruh-pin-modul-lainnya-modem-max485-ir-sensor--rtc)
7. [Skema Visual Menyeluruh Tata Letak Breadboard 830 Titik](#7-skema-visual-menyeluruh-tata-letak-breadboard-830-titik)
8. [Panduan Langkah Demi Langkah Perakitan Fisik di Breadboard](#8-panduan-langkah-demi-langkah-perakitan-fisik-di-breadboard)
9. [Tabel Master Pinout Colokan Lubang Breadboard (Matrix 100% Lengkap)](#9-tabel-master-pinout-colokan-lubang-breadboard-matrix-100-lengkap)
10. [Checklist Akhir Verifikasi Anti-Konslet Sebelum USB Dicolokkan](#10-checklist-akhir-verifikasi-anti-konslet-sebelum-usb-dicolokkan)

---

## 🧠 1. Prinsip Fisik Projectboard 830 Titik (Memahami Rel Daya vs Kolom Logika)

Agar perakitan tidak membingungkan, pahami cara kerja lempengan logam tembaga yang tersembunyi di dalam plastik breadboard:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 🔴 REL MENDATAR ATAS (+) : Tersambung secara HORIZONTAL ke samping dari lubang 1 sampai ujung kanan.   │
│ 🔵 REL MENDATAR ATAS (-) : Tersambung secara HORIZONTAL ke samping dari lubang 1 sampai ujung kanan.   │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 🔲 BARIS HURUF a - b - c - d - e : Tersambung secara VERTIKAL ke atas-bawah (Tiap angka kolom isi 5)   │
│ ══════════════════════════════ PARIT PEMISAH TENGAH (TERPUTUS 100%) ══════════════════════════════════ │
│ 🔲 BARIS HURUF f - g - h - i - j : Tersambung secara VERTIKAL ke atas-bawah (Tiap angka kolom isi 5)   │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 🔵 REL MENDATAR BAWAH (-) : Tersambung secara HORIZONTAL ke samping dari lubang 1 sampai ujung kanan.  │
│ 🟠 REL MENDATAR BAWAH (+) : Tersambung secara HORIZONTAL ke samping dari lubang 1 sampai ujung kanan.  │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

1. **Rel Daya Atas & Bawah (Power Rails - Garis Merah dan Biru):**
   * Lubang-lubang di sepanjang garis merah menyatu menjadi **satu lempengan tembaga panjang horizontal**.
   * Lubang-lubang di sepanjang garis biru menyatu menjadi **satu lempengan tembaga panjang horizontal**.
   * *Fungsi:* Jalur distribusi daya (Power Bus) agar banyak perangkat bisa mengambil setrum dan ground tanpa perlu menyolder sambungan cabang.
2. **Kolom Terminal Komponen (Angka 1 sampai 63):**
   * Tiap nomor kolom memiliki 5 lubang yang menyatu secara **vertikal (atas-bawah)**.
   * Lubang `a, b, c, d, e` pada kolom yang sama (misal Kolom 25: `a25, b25, c25, d25, e25`) saling terhubung satu sama lain.
   * Lubang `f, g, h, i, j` pada kolom yang sama (misal Kolom 25: `f25, g25, h25, i25, j25`) saling terhubung satu sama lain.
3. **Parit Pemisah Tengah (Center Divider Trench):**
   * Memutus koneksi antara kelompok `a..e` dan kelompok `f..j`.
   * Kolom `e25` **TIDAK TERHUBUNG** ke `f25`. Di tengahnya ada celah plastik isolator.
   * *Fungsi:* Tempat menancapkan kaki chip IC atau modul mikrokontroler (seperti ESP-32S) agar pin kiri dan pin kanan tidak konslet/saling terhubung.

---

## 💡 2. Pembedahan Tuntas: Konsep "Sebelum vs Sesudah" Kapasitor (Analogi Stopkontak Listrik)

Banyak pemula merasa ragu: *"Apakah kabel dari ESP32 atau kabel ke Modem harus dicolokkan SEBELUM atau SESUDAH kapasitor?"*

> [!IMPORTANT]
> **JAWABAN ILMIAH ELEKTRONIKA: BEBAS 100%! TIDAK ADA URUTAN SEBELUM ATAU SESUDAH DI SEPANJANG SATU REL BREADBOARD.**

### 🔌 Analogi Nyata: Stopkontak T 4-Lubang di Lantai Kamar
Bayangkan kamu memiliki stopkontak 4 lubang di lantai:
* Di balik lubang 1, 2, 3, dan 4 ada **satu lempengan besi tembaga utuh**.
* Lubang 1 dicolok kabel dari PLN (Sumber Listrik).
* Lubang 2 dicolok Charger Laptop.
* Lubang 3 dicolok Kipas Angin.
* Lubang 4 dicolok Lampu Belajar.

Apakah Lampu Belajar harus dicolokkan "sebelum" atau "sesudah" Kipas Angin? **Sama sekali BEBAS dan TIDAK BERPENGARUH**, karena keempat lubang itu menempel pada lempengan tembaga yang sama! Selama dicolokkan di stopkontak yang sama, lampu akan langsung menyala terang dan kipas akan langsung berputar kencang.

Hal ini sama persis dengan **Rel Merah (+5V)** dan **Rel Biru (GND)** pada breadboard:
* Kapasitor C1 (Elco 100uF) dan C2 (Mylar 100nF) dipasang secara **PARALEL** (menjembatani) antara Rel Merah dan Rel Biru.
* Arus listrik dari kabel 5V ESP32 mengisi seluruh lempeng rel merah secara instan (kecepatan cahaya).
* Di lubang nomor berapa pun kabel VIN Modem dicolokkan di rel merah itu, ia sudah berada di dalam satu lempeng tembaga yang distabilkan oleh kedua kapasitor tersebut!

---

## 🔬 3. Analisis Konfigurasi Pemasangan Kapasitor C1 & C2 (Metode Pascol vs Metode Direct)

Di lapangan, ada dua cara memasang kapasitor ini ke breadboard. Keduanya bekerja secara sempurna:

```text
               ┌─────────────────────────────────────────────────────────┐
               │ OPSI A: METODE PASCOL (Menggunakan Kolom Tengah h25/g25)│
               └─────────────────────────────────────────────────────────┘
Rel Merah (+) Atas : [Lubang 1: 5V ESP32] ── [Lubang 2: Kaki + Elco C1] ── [Lubang 3: Kaki 1 Mylar C2] ── [Lubang 4: VIN Modem]
                                                      │                               │
                                            (Kaki Panjang Melengkung)       (Kaki 1 Mylar Melengkung)
                                                      │                               │
Kolom Baris h      :                                 h25                             h26
                                                      │ (Tersambung Vertikal)         │ (Tersambung Vertikal)
Kolom Baris g      :                                 g25                             g26
                                                      │                               │
                                             [Kabel Jumper Hitam]            [Kabel Jumper Hitam]
                                                      │                               │
                                                      ▼                               ▼
Rel Biru (-) Atas  : [Lubang 1: GND ESP] ────── [Lubang 2: Terima Jumper] ──── [Lubang 3: Terima Jumper] ── [Lubang 4: GND Modem]

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

               ┌─────────────────────────────────────────────────────────┐
               │ OPSI B: METODE DIRECT (Langsung Menyeberang Rel Merah-Biru)│
               └─────────────────────────────────────────────────────────┘
Rel Merah (+) Atas : [Lubang 1: 5V ESP32] ── [Lubang 2: Kaki + Elco C1] ── [Lubang 3: Kaki 1 Mylar C2] ── [Lubang 4: VIN Modem]
                                                      │                               │
                                                (Kaki Positif)                   (Kaki 1 Mylar)
                                                 Kapasitor C1                     Kapasitor C2
                                                (Kaki Negatif)                   (Kaki 2 Mylar)
                                                      │                               │
Rel Biru (-) Atas  : [Lubang 1: GND ESP] ── [Lubang 2: Kaki - Elco C1] ── [Lubang 3: Kaki 2 Mylar C2] ── [Lubang 4: GND Modem]
```

### Penjelasan Perbandingan:
1. **Mengapa Metode Pascol (Opsi A) Valid dan Berfungsi?**
   * Kaki negatif Elco masuk ke `h25`. Karena satu kolom vertikal `f..j` menyatu, maka lubang `g25` otomatis terhubung dengan `h25`.
   * Saat `g25` dicolok kabel jumper menuju ke Rel Biru GND, maka kaki negatif Elco resmi tersambung ke GND!
   * Begitu juga dengan Mylar di `h26` dan jumper dari `g26` ke GND.
   * **Kesimpulan:** Rangkaian ini 100% aman dan bekerja dengan baik.
2. **Mengapa Metode Direct (Opsi B) Lebih Disarankan Jika Ingin Ringkas?**
   * Karena jarak antara Rel Merah Atas dan Rel Biru Atas hanya 1 baris, kedua kaki kapasitor bisa langsung ditancapkan: Kaki (+) di Rel Merah Lubang 2, dan Kaki (-) di Rel Biru Lubang 2.
   * *Keuntungan:* Menghemat 2 kabel jumper dan menghemat area kolom tengah breadboard agar tidak ruwet.
3. **Polaritas Fisik Kapasitor:**
   * **Kapasitor Elco 100uF 16V (`C1` - Tabung Silinder Hitam):**
     * **Kaki Panjang (`+`)** $ightarrow$ Wajib ke **Rel Merah (+5V)**.
     * **Kaki Pendek (`-`)** yang memiliki **sablon garis putih bertanda minus (`-`)** di badannya $ightarrow$ Wajib ke **Rel Biru (GND)**.
     * *Peringatan:* Jika kaki Elco terbalik, kapasitor akan panas dan bisa rusak!
   * **Kapasitor Mylar 100nF (`C2` - Bentuk Kotak Hijau Kecil `2A104J`):**
     * Sifatnya **Non-Polar** (bebas bolak-balik kaki 1 dan kaki 2).
     * Satu kaki ke Rel Merah (+5V), satu kaki lagi ke Rel Biru (GND).

---

## ⚡ 4. Konsep Jumper Common Ground: Rel Biru Atas ke Rel Biru Bawah

Pertanyaan penting: *"Kita jumper Rel Biru Bawah ke Rel Biru Atas, posisinya sebelum atau sesudah kapasitor?"*

> **JAWABAN: SAMA SEKALI BEBAS!**

* Seluruh lubang di Rel Biru Atas adalah satu kesatuan lempengan ground (0 Volt).
* Kamu bisa menancapkan kabel jumper ground di Lubang 5 (setelah kapasitor), di Lubang 1 (sebelum kapasitor), atau di mana saja di sepanjang Rel Biru Atas.
* Ujung lainnya dicolokkan ke Rel Biru Bawah (misal Lubang 1).
* **Efek Fisik:** Sekarang seluruh sensor di bawah, modul converter MAX485, dan modem 4G di atas memiliki titik acuan tegangan yang sama persis (Common Ground 0V). Ini mencegah error pembacaan data bus I2C maupun sinyal RS485!

---

## 🔌 5. Pembedahan Tuntas: Resistor Pull-up R1 & R2 (4.7kΩ) pada Bus I2C Kolom 30 & 31

Pertanyaan penting: *"Lubang 2 dan 3 kan terhubung kaki 1 resistor, nah kaki 2 nya berarti mengarah langsung ke pin SDA dan SCL di ESP32?"*

### Mengapa Bus I2C Butuh Resistor Pull-up?
Jalur komunikasi I2C (SCL dan SDA) bersifat *Open-Drain*. Artinya, chip ESP32 dan sensor hanya bisa menarik kabel sinyal ke bawah (menjadi LOW / 0V). Untuk membuat kabel sinyal melambung kembali ke tegangan tinggi (HIGH / 3.3V), dibutuhkan **Resistor Pull-up (R1 & R2 sebesar 4.7kΩ)** yang menarik kabel tersebut ke sumber tegangan **+3.3V**.

> [!CAUTION]
> **BAHAYA FATAL:** JANGAN PERNAH menghubungkan kaki resistor pull-up ke Rel 5V!
> Sensor suhu MLX90614 dan pin GPIO ESP32 bekerja pada level logika **3.3 Volt**. Jika ditarik ke 5V, pin ESP32 dan sensor bisa rusak terbakar!

### Arsitektur Terminal Bersama Kolom 30 (SCL) & Kolom 31 (SDA)
Kita manfaatkan kolom vertikal breadboard sebagai **Terminal Distribusi (Bus Terminal)**:

```text
              KOLOM 30 (TERMINAL BUS SCL)             KOLOM 31 (TERMINAL BUS SDA)
              ═══════════════════════════             ═══════════════════════════
        f30 : [ Kaki 2 Resistor R1 (4.7k)     ] f31 : [ Kaki 2 Resistor R2 (4.7k)     ]
        g30 : [ Kabel ESP32 GPIO 22 (SCL)     ] g31 : [ Kabel ESP32 GPIO 21 (SDA)     ]
        h30 : [ Kabel SCL Sensor Fasa R       ] h31 : [ Kabel SDA Sensor Fasa R       ]
        i30 : [ Kabel SCL Sensor Fasa S       ] i31 : [ Kabel SDA Sensor Fasa S       ]
        j30 : [ Kabel SCL Sensor Fasa T       ] j31 : [ Kabel SDA Sensor Fasa T       ]
```

### Rincian Pemasangan Fisik:
1. **Resistor R1 (4.7kΩ - Kode Warna: Kuning - Ungu - Merah - Emas):**
   * **Kaki 1:** Tancapkan di **Rel Merah Bawah (+3.3V)**.
   * **Kaki 2:** Tancapkan di lubang **`f30`** (Kolom SCL).
2. **Resistor R2 (4.7kΩ - Kode Warna: Kuning - Ungu - Merah - Emas):**
   * **Kaki 1:** Tancapkan di **Rel Merah Bawah (+3.3V)**.
   * **Kaki 2:** Tancapkan di lubang **`f31`** (Kolom SDA).
3. **Kabel Sinyal Clock (SCL) dari ESP32:**
   * Ambil 1 kabel jumper dari pin **GPIO 22 ESP32** $ightarrow$ Tancapkan ke lubang **`g30`**.
4. **Kabel Sinyal Data (SDA) dari ESP32:**
   * Ambil 1 kabel jumper dari pin **GPIO 21 ESP32** $ightarrow$ Tancapkan ke lubang **`g31`**.
5. **Kabel SCL dari 3x Sensor MLX90614:**
   * Kabel SCL Sensor Fasa R $ightarrow$ Tancapkan ke lubang **`h30`**.
   * Kabel SCL Sensor Fasa S $ightarrow$ Tancapkan ke lubang **`i30`**.
   * Kabel SCL Sensor Fasa T $ightarrow$ Tancapkan ke lubang **`j30`**.
6. **Kabel SDA dari 3x Sensor MLX90614:**
   * Kabel SDA Sensor Fasa R $ightarrow$ Tancapkan ke lubang **`h31`**.
   * Kabel SDA Sensor Fasa S $ightarrow$ Tancapkan ke lubang **`i31`**.
   * Kabel SDA Sensor Fasa T $ightarrow$ Tancapkan ke lubang **`j31`**.

*Hasilnya:* Seluruh sensor IR, resistor pull-up, dan pin ESP32 otomatis tersambung secara paralel dalam satu bus data yang bersih tanpa sambungan kabel bercabang yang ruwet!

---

## 📶 6. Pembedahan Seluruh Pin Modul Lainnya (Modem, MAX485, IR Sensor, & RTC)

Bagaimana dengan modul-modul lainnya? Berikut adalah panduan penyambungan langsung (*point-to-point*) menggunakan kabel jumper:

### A. Modem 4G LTE SIMCom A7670C (UART1 & Power)
Modem ini membutuhkan arus sesaat hingga 2 Ampere saat memancarkan gelombang radio LTE ke BTS, sehingga wajib mendapatkan suplai 5V yang sudah terpasang kapasitor buffer:
1. **Daya (Power Supply):**
   * **Pin 1 (VIN / VCC):** Ambil kabel jumper $ightarrow$ Colokkan ke **Rel Merah (+) Atas Lubang 4** (Jalur 5V bersih).
   * **Pin 2 (GND):** Ambil kabel jumper $ightarrow$ Colokkan ke **Rel Biru (-) Atas Lubang 4** (Jalur Ground utama).
2. **Komunikasi Data Serial (UART1) ke ESP32:**
   * **Pin 3 (TXD Modem):** Ambil kabel jumper $ightarrow$ Colokkan langsung ke pin **GPIO 14 (RX1)** ESP-32S.
   * **Pin 4 (RXD Modem):** Ambil kabel jumper $ightarrow$ Colokkan langsung ke pin **GPIO 27 (TX1)** ESP-32S.
3. **Kontrol Daya (Power Key Pulse):**
   * **Pin 5 (PWK / PEN Modem):** Ambil kabel jumper $ightarrow$ Colokkan langsung ke pin **GPIO 12** ESP-32S.
4. **Aksesoris Fisik:**
   * Tancapkan konektor antena fleksibel/batang 4G ke konektor emas IPEX di modem.
   * Pasang kartu Nano-SIM Indosat M2M Cisco Jasper ke slot SIM card dengan posisi kuningan menghadap ke bawah.

### B. Modul Converter RS485 MAX485 XY-017 (UART2 & KWH Meter)
Modul ini bertugas menjembatani komunikasi Modbus-RTU antara ESP32 dan KWH Meter Fort FCN3000:
1. **Daya (Power Supply 3.3V):**
   * **Pin VCC:** Ambil kabel jumper $ightarrow$ Colokkan ke **Rel Merah Bawah (+3.3V)**.
   * **Pin GND:** Ambil kabel jumper $ightarrow$ Colokkan ke **Rel Biru Bawah (GND)**.
2. **Komunikasi Data Serial (UART2) ke ESP32:**
   * **Pin RO (Receiver Output):** Ambil kabel jumper $ightarrow$ Colokkan langsung ke pin **GPIO 16 (RX2)** ESP-32S.
   * **Pin DI (Driver Input):** Ambil kabel jumper $ightarrow$ Colokkan langsung ke pin **GPIO 17 (TX2)** ESP-32S.
3. **Kendali Arah Alir Data (Flow Control DE & RE):**
   * Modul MAX485 memiliki pin **DE** (Driver Enable) dan **RE** (Receiver Enable berdampingan).
   * Sambungkan pin DE dan pin RE menjadi satu menggunakan kabel jumper bercabang atau kawat, lalu colokkan ke pin **GPIO 4** ESP-32S.
4. **Sinyal Industri RS485 ke KWH Meter Fort FCN3000:**
   * Buka terminal sekrup baut di modul MAX485:
   * **Terminal A+ (D+):** Hubungkan kabel ke **Terminal A** KWH Meter Fort FCN3000.
   * **Terminal B- (D-):** Hubungkan kabel ke **Terminal B** KWH Meter Fort FCN3000.

### C. 3x Sensor Suhu IR MLX90614 (Fasa R, S, T)
Setiap modul sensor memiliki 4 kabel pin: `VIN`, `GND`, `SCL`, `SDA`.
1. **Daya Seluruh Sensor:**
   * Satukan seluruh kabel **VIN (Merah)** dari ketiga sensor $ightarrow$ Colokkan ke **Rel Merah Bawah (+3.3V)**.
   * Satukan seluruh kabel **GND (Hitam)** dari ketiga sensor $ightarrow$ Colokkan ke **Rel Biru Bawah (GND)**.
2. **Kabel Clock & Data:**
   * SCL Sensor R (`0x5A`) $ightarrow$ `h30`
   * SCL Sensor S (`0x5B`) $ightarrow$ `i30`
   * SCL Sensor T (`0x5C`) $ightarrow$ `j30`
   * SDA Sensor R (`0x5A`) $ightarrow$ `h31`
   * SDA Sensor S (`0x5B`) $ightarrow$ `i31`
   * SDA Sensor T (`0x5C`) $ightarrow$ `j31`

### D. Modul Jam Presisi RTC DS3231 (Ketika Barang Tiba)
Ketika modul fisik RTC DS3231 tiba di meja kerjamu:
1. **Pin VCC:** Colokkan ke **Rel Merah Bawah (+3.3V)**.
2. **Pin GND:** Colokkan ke **Rel Biru Bawah (GND)**.
3. **Pin SCL:** Colokkan menumpang ke terminal SCL (misal di lubang seberang parit `a30` yang di-jumper ke `f30`, atau gunakan kabel jumper cabang).
4. **Pin SDA:** Colokkan menumpang ke terminal SDA (misal di lubang seberang parit `a31` yang di-jumper ke `f31`, atau gunakan kabel jumper cabang).

---

## 🗺️ 7. Skema Visual Menyeluruh Tata Letak Breadboard 830 Titik

```text
======================= [ REL ATAS BREADBOARD : DAYA 5V & MODEM 4G ] =======================

Rel Merah (+) : [Colok 5V ESP32] ── [Kaki + Elco 100uF] ── [Kaki 1 Mylar 100nF] ── [Kabel VIN Modem]
                       │                     │                      │                    │
                       ▼                     ▼                      ▼                    ▼
                (Sumber 5V USB)        (Kaki Panjang)         (Bebas Polar)       (Power ke Modem)
────────────────────────────────────────────────────────────────────────────────────────────
Rel Biru (-)  : [Colok GND ESP32] ── [Kaki - Elco 100uF] ── [Kaki 2 Mylar 100nF] ── [Kabel GND Modem]
(GND Utama)            │                     │                      │                    │
                       │               (Garis Putih -)        (Bebas Polar)              │
                       ├─────────────────────────────────────────────────────────────────┘
                       ▼
             [KABEL JUMPER GROUND] ──► (Menghubungkan Rel Biru Atas ke Rel Biru Bawah)
                       ▼
======================= [ REL BAWAH BREADBOARD : DAYA SENSOR 3.3V & GND ] ===================

Rel Biru (-)  : [Terima Jumper] ── [GND Sensor R] ── [GND Sensor S] ── [GND Sensor T] ── [GND MAX485]
(GND Bawah)            ▲                  ▲                 ▲                 ▲                ▲
                       └──────────────────┴─────────────────┴─────────────────┴────────────────┘
────────────────────────────────────────────────────────────────────────────────────────────
Rel Merah (+) : [Colok 3V3 ESP32] ── [Kaki 1 R1] ── [Kaki 1 R2] ── [VCC Sensor R/S/T] ── [VCC MAX485]
(+3.3V Bawah)          ▲                  ▲              ▲                 ▲                   ▲
                       │             (Pull-up SCL)  (Pull-up SDA)     (Power 3x IR)      (Power RS485)
                       └──────────────────┴──────────────┴─────────────────┴───────────────────┘

======================= [ KOLOM TERMINAL DATA I2C (TENGAH BAWAH) ] ==========================

             KOLOM 30 (TERMINAL BUS SCL)             KOLOM 31 (TERMINAL BUS SDA)
             ═══════════════════════════             ═══════════════════════════
       f30 : [ Kaki 2 Resistor R1 (4.7k)     ] f31 : [ Kaki 2 Resistor R2 (4.7k)     ]
       g30 : [ Kabel ESP32 GPIO 22 (SCL)     ] g31 : [ Kabel ESP32 GPIO 21 (SDA)     ]
       h30 : [ Kabel SCL Sensor Fasa R       ] h31 : [ Kabel SDA Sensor Fasa R       ]
       i30 : [ Kabel SCL Sensor Fasa S       ] i31 : [ Kabel SDA Sensor Fasa S       ]
       j30 : [ Kabel SCL Sensor Fasa T       ] j31 : [ Kabel SDA Sensor Fasa T       ]
```

---

## 🛠️ 8. Panduan Langkah Demi Langkah Perakitan Fisik di Breadboard

Lakukan langkah-langkah berikut secara berurutan:

### 🔹 Langkah 1: Pasang ESP-32S & Distribusikan Rel Daya
1. Tancapkan modul **ESP-32S (38-Pin)** menyeberangi parit tengah breadboard di sisi kiri (misal Kolom 1 sampai Kolom 19).
2. Ambil 1 kabel jumper (warna Merah): Colokkan dari pin **5V / VIN ESP32** ke **Rel Merah (+) Atas Lubang 1**.
3. Ambil 1 kabel jumper (warna Hitam): Colokkan dari pin **GND ESP32** ke **Rel Biru (-) Atas Lubang 1**.
4. Ambil 1 kabel jumper (warna Oranye/Kuning): Colokkan dari pin **3V3 ESP32** ke **Rel Merah (+) Bawah Lubang 1**.
*(Catatan: Jangan colokkan kabel USB ke laptop dulu sampai seluruh rangkaian selesai diperiksa!)*

### 🔹 Langkah 2: Pasang Kapasitor Buffer C1 & C2 di Rel Atas
1. **Kapasitor Elco 100uF 16V (`C1`):**
   * Tancapkan kaki panjang (`+`) di **Rel Merah (+) Atas Lubang 2**.
   * Tancapkan kaki pendek bergaris putih (`-`) di **Rel Biru (-) Atas Lubang 2** *(atau jika pakai metode kolom, tancap di `h25` lalu jumper `g25` ke Rel Biru)*.
2. **Kapasitor Mylar 100nF (`C2 / 2A104J`):**
   * Tancapkan Kaki 1 di **Rel Merah (+) Atas Lubang 3**.
   * Tancapkan Kaki 2 di **Rel Biru (-) Atas Lubang 3** *(atau jika pakai metode kolom, tancap di `h26` lalu jumper `g26` ke Rel Biru)*.

### 🔹 Langkah 3: Pasang Jumper Ground Bersama (Common Ground)
1. Ambil 1 kabel jumper hitam panjang.
2. Tancapkan satu ujung di **Rel Biru (-) Atas Lubang 5**.
3. Tancapkan ujung lainnya di **Rel Biru (-) Bawah Lubang 1**.
*(Sekarang Rel Biru Atas dan Bawah sudah menjadi satu kesatuan 0V).*

### 🔹 Langkah 4: Pasang Resistor Pull-up R1 & R2 di Kolom 30 & 31
1. Ambil Resistor R1 (4.7kΩ):
   * Tancapkan Kaki 1 di **Rel Merah Bawah (+3.3V)**.
   * Tancapkan Kaki 2 di lubang **`f30`**.
2. Ambil Resistor R2 (4.7kΩ):
   * Tancapkan Kaki 1 di **Rel Merah Bawah (+3.3V)**.
   * Tancapkan Kaki 2 di lubang **`f31`**.
3. Hubungkan logika I2C ESP32:
   * Kabel jumper dari pin **GPIO 22 ESP32** $ightarrow$ tancapkan ke lubang **`g30`** (Jalur SCL).
   * Kabel jumper dari pin **GPIO 21 ESP32** $ightarrow$ tancapkan ke lubang **`g31`** (Jalur SDA).

### 🔹 Langkah 5: Pasang 3x Sensor Suhu IR MLX90614
1. Colokkan seluruh kabel **VIN (Merah)** sensor ke **Rel Merah Bawah (+3.3V)**.
2. Colokkan seluruh kabel **GND (Hitam)** sensor ke **Rel Biru Bawah (GND)**.
3. Hubungkan kabel clock SCL:
   * SCL Sensor Fasa R $ightarrow$ tancapkan di lubang **`h30`**.
   * SCL Sensor Fasa S $ightarrow$ tancapkan di lubang **`i30`**.
   * SCL Sensor Fasa T $ightarrow$ tancapkan di lubang **`j30`**.
4. Hubungkan kabel data SDA:
   * SDA Sensor Fasa R $ightarrow$ tancapkan di lubang **`h31`**.
   * SDA Sensor Fasa S $ightarrow$ tancapkan di lubang **`i31`**.
   * SDA Sensor Fasa T $ightarrow$ tancapkan di lubang **`j31`**.

### 🔹 Langkah 6: Pasang Modem 4G LTE SIMCom A7670C
1. Ambil kabel jumper dari pin **VIN Modem** $ightarrow$ tancapkan di **Rel Merah (+) Atas Lubang 4**.
2. Ambil kabel jumper dari pin **GND Modem** $ightarrow$ tancapkan di **Rel Biru (-) Atas Lubang 4**.
3. Ambil kabel jumper dari pin **TXD Modem** $ightarrow$ tancapkan langsung ke pin **GPIO 14 (RX1)** ESP-32S.
4. Ambil kabel jumper dari pin **RXD Modem** $ightarrow$ tancapkan langsung ke pin **GPIO 27 (TX1)** ESP-32S.
5. Ambil kabel jumper dari pin **PWK Modem** $ightarrow$ tancapkan langsung ke pin **GPIO 12** ESP-32S.
6. Pasang antena 4G dan masukkan kartu SIM Indosat M2M Jasper.

### 🔹 Langkah 7: Pasang Modul Converter RS485 MAX485 XY-017
1. Colokkan pin **VCC** MAX485 ke **Rel Merah Bawah (+3.3V)**.
2. Colokkan pin **GND** MAX485 ke **Rel Biru Bawah (GND)**.
3. Colokkan pin **RO** MAX485 langsung ke pin **GPIO 16 (RX2)** ESP-32S.
4. Colokkan pin **DI** MAX485 langsung ke pin **GPIO 17 (TX2)** ESP-32S.
5. Satukan pin **DE & RE** MAX485, lalu colokkan ke pin **GPIO 4** ESP-32S.
6. Hubungkan terminal sekrup baut:
   * Terminal **A+ (D+)** MAX485 $ightarrow$ sambungkan ke **Terminal A** KWH Meter Fort FCN3000.
   * Terminal **B- (D-)** MAX485 $ightarrow$ sambungkan ke **Terminal B** KWH Meter Fort FCN3000.

---

## 📋 9. Tabel Master Pinout Colokan Lubang Breadboard (Matrix 100% Lengkap)

| No | Modul / Komponen | Pin Modul | Posisi Fisik di Breadboard | Keterangan & Fungsi |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **ESP-32S DevKit** | `5V / VIN` | Rel Merah (+) Atas Lubang 1 | Output 5V dari kabel USB Laptop |
| 2 | | `GND` | Rel Biru (-) Atas Lubang 1 | Ground Utama Sistem |
| 3 | | `3V3` | Rel Merah (+) Bawah Lubang 1 | Output 3.3V teregulasi untuk sensor |
| 4 | | `GPIO 14` | Langsung ke Pin 3 (TXD) Modem A7670C | UART1 RX (Menerima data respon modem) |
| 5 | | `GPIO 27` | Langsung ke Pin 4 (RXD) Modem A7670C | UART1 TX (Mengirim AT Command ke modem) |
| 6 | | `GPIO 12` | Langsung ke Pin 5 (PWK) Modem A7670C | Pulsa kendali power on/off modem 4G |
| 7 | | `GPIO 16` | Langsung ke Pin RO Modul MAX485 | UART2 RX (Menerima data frame Modbus) |
| 8 | | `GPIO 17` | Langsung ke Pin DI Modul MAX485 | UART2 TX (Mengirim request Modbus) |
| 9 | | `GPIO 4` | Langsung ke Pin DE & RE Modul MAX485 | Flow control arah alir RS485 |
| 10 | | `GPIO 22` | Kolom 30 Lubang `g30` | Master I2C Clock (SCL) |
| 11 | | `GPIO 21` | Kolom 31 Lubang `g31` | Master I2C Data (SDA) |
| 12 | **Elco C1 (100uF)** | Kaki (+) Panjang | Rel Merah (+) Atas Lubang 2 | Tandon arus 2A peredam lonjakan daya |
| 13 | | Kaki (-) Pendek | Rel Biru (-) Atas Lubang 2 (atau `h25` ke GND) | Ground tandon arus (sablon garis putih `-`) |
| 14 | **Mylar C2 (100nF)**| Kaki 1 | Rel Merah (+) Atas Lubang 3 | Filter noise frekuensi tinggi |
| 15 | | Kaki 2 | Rel Biru (-) Atas Lubang 3 (atau `h26` ke GND) | Ground filter noise (non-polar bebas) |
| 16 | **Modem A7670C** | `VIN` | Rel Merah (+) Atas Lubang 4 | Asupan daya 5V bersih terfilter |
| 17 | | `GND` | Rel Biru (-) Atas Lubang 4 | Ground modem bersama |
| 18 | **Jumper Common GND**| Kawat Hitam | Rel Biru Atas Lubang 5 $ightarrow$ Rel Biru Bawah Lubang 1 | Menyatukan Ground 0V seluruh sistem |
| 19 | **Resistor R1 (4.7k)**| Kaki 1 | Rel Merah (+) Bawah (+3.3V) | Tarikan tegangan HIGH ke 3.3V |
| 20 | | Kaki 2 | Kolom 30 Lubang `f30` | Terhubung ke seluruh jalur SCL |
| 21 | **Resistor R2 (4.7k)**| Kaki 1 | Rel Merah (+) Bawah (+3.3V) | Tarikan tegangan HIGH ke 3.3V |
| 22 | | Kaki 2 | Kolom 31 Lubang `f31` | Terhubung ke seluruh jalur SDA |
| 23 | **Sensor IR Fasa R** | `VIN` | Rel Merah (+) Bawah (+3.3V) | Asupan daya sensor 3.3V |
| 24 | | `GND` | Rel Biru (-) Bawah (GND) | Ground sensor |
| 25 | | `SCL` | Kolom 30 Lubang `h30` | Sinyal Clock I2C Fasa R (`0x5A`) |
| 26 | | `SDA` | Kolom 31 Lubang `h31` | Sinyal Data I2C Fasa R (`0x5A`) |
| 27 | **Sensor IR Fasa S** | `VIN` | Rel Merah (+) Bawah (+3.3V) | Asupan daya sensor 3.3V |
| 28 | | `GND` | Rel Biru (-) Bawah (GND) | Ground sensor |
| 29 | | `SCL` | Kolom 30 Lubang `i30` | Sinyal Clock I2C Fasa S (`0x5B`) |
| 30 | | `SDA` | Kolom 31 Lubang `i31` | Sinyal Data I2C Fasa S (`0x5B`) |
| 31 | **Sensor IR Fasa T** | `VIN` | Rel Merah (+) Bawah (+3.3V) | Asupan daya sensor 3.3V |
| 32 | | `GND` | Rel Biru (-) Bawah (GND) | Ground sensor |
| 33 | | `SCL` | Kolom 30 Lubang `j30` | Sinyal Clock I2C Fasa T (`0x5C`) |
| 34 | | `SDA` | Kolom 31 Lubang `j31` | Sinyal Data I2C Fasa T (`0x5C`) |
| 35 | **MAX485 XY-017** | `VCC` | Rel Merah (+) Bawah (+3.3V) | Asupan daya converter RS485 |
| 36 | | `GND` | Rel Biru (-) Bawah (GND) | Ground converter RS485 |
| 37 | | `A+ (D+)` | Terminal A KWH Meter Fort FCN3000 | Kabel transmisi diferensial data positif |
| 38 | | `B- (D-)` | Terminal B KWH Meter Fort FCN3000 | Kabel transmisi diferensial data negatif |

---

## 🔍 10. Checklist Akhir Verifikasi Anti-Konslet Sebelum USB Dicolokkan

Lakukan pemeriksaan mata selama 30 detik sebelum mencolokkan kabel Micro-USB ke laptop:
1. [ ] **Verifikasi Pemisahan Tegangan Mutlak:** Pastikan tidak ada kawat jumper yang menghubungkan Rel Merah Atas (+5V) ke Rel Merah Bawah (+3.3V). *(Kedua rel merah ini WAJIB terisolasi 100%)*.
2. [ ] **Verifikasi Jumper Ground:** Pastikan kawat jumper penghubung Rel Biru Atas ke Rel Biru Bawah sudah tertancap kokoh.
3. [ ] **Verifikasi Polaritas Elco C1:** Pastikan kaki sisi sablon garis putih minus (`-`) tertancap di Rel Biru GND, dan kaki polosnya (`+`) tertancap di Rel Merah 5V.
4. [ ] **Verifikasi Pull-up Resistor:** Pastikan Kaki 1 kedua resistor 4.7kΩ menancap di Rel Merah Bawah (+3.3V), BUKAN di Rel Merah Atas (+5V).
5. [ ] **Verifikasi Pin Serial Modem:** Pastikan TXD Modem mengarah ke GPIO 14, dan RXD Modem mengarah ke GPIO 27 (tidak tertukar).
6. [ ] **Verifikasi Sambungan RS485:** Pastikan kabel A+ dan B- terpasang kuat di terminal KWH Meter dan tidak saling menyentuh serabut kawatnya.

Jika seluruh checklist di atas sudah tercentang `[x]`, colokkan kabel USB dari Laptop ke port ESP-32S. Lampu LED indikator ESP32 dan Modem 4G akan langsung menyala aktif!
