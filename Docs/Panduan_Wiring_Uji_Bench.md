# 🔌 Panduan Lengkap Sambungan Wiring Uji Bench Test GAPIN (PSU 5V 3A)

Dokumen ini adalah **panduan komprehensif pemasangan kabel sistem GAPIN** saat menggunakan **Power Supply SMPS Industri 5V 3A (15 Watt)** atau Terminal Daya Blok `J9` pada PCB jadi.

> [!NOTE]
> **Kondisi Pengujian Meja Penuh (Full Bench Test):**
> 1. Sumber daya utama sistem disuplai oleh adaptor/power supply switching (SMPS) **5V 3A DC** yang dihubungkan ke rel daya utama breadboard (atau terminal baut `J9` pada PCB).
> 2. Pin `5V / VIN` pada ESP-32S kini bertindak sebagai **INPUT** penerima daya 5V dari PSU eksternal.
> 3. KWH Meter 3-Fasa Fort FCN3000 diuji di meja kerja dengan beban 1-fasa (Fasa R aktif bertegangan ~220V dan berarus beban, sedangkan Fasa S dan Fasa T bertegangan 0.0V dan berarus 0.0A).
> 4. Modem 4G LTE SIMCom A7670C sudah teruji **100% HEALTHY** dan siap mengirimkan payload JSON Modbus + Suhu 3-Fasa ke MQTT Broker.

---

## 📖 DAFTAR ISI
1. [Prinsip Fisik Distribusi Daya Eksternal SMPS 5V 3A](#1-prinsip-fisik-distribusi-daya-eksternal-smps-5v-3a)
2. [Pembedahan Tuntas: Konsep "Sebelum vs Sesudah" Kapasitor Buffer 5V](#2-pembedahan-tuntas-konsep-sebelum-vs-sesudah-kapasitor-buffer-5v)
3. [Analisis Konfigurasi Kapasitor C1 & C2 (Metode Pascol vs Metode Direct)](#3-analisis-konfigurasi-kapasitor-c1--c2-metode-pascol-vs-metode-direct)
4. [Konsep Common Ground Bersama Seluruh Sistem (0 Volt Acuan)](#4-konsep-common-ground-bersama-seluruh-sistem-0-volt-acuan)
5. [Pembedahan Tuntas: Resistor Pull-up R1 & R2 (4.7kΩ) pada Bus I2C Kolom 30 & 31](#5-pembedahan-tuntas-resistor-pull-up-r1--r2-47kω-pada-bus-i2c-kolom-30--31)
6. [Pembedahan Seluruh Pin Modul Lainnya (Modem, MAX485, IR Sensor, & RTC)](#6-pembedahan-seluruh-pin-modul-lainnya-modem-max485-ir-sensor--rtc)
7. [Skema Visual Menyeluruh Tata Letak Breadboard Mode PSU 5V 3A](#7-skema-visual-menyeluruh-tata-letak-breadboard-mode-psu-5v-3a)
8. [Panduan Langkah Demi Langkah Perakitan Fisik Sistem Penuh](#8-panduan-langkah-demi-langkah-perakitan-fisik-sistem-penuh)
9. [Tabel Master Pinout Colokan Lubang Breadboard (Mode PSU SMPS 5V 3A)](#9-tabel-master-pinout-colokan-lubang-breadboard-mode-psu-smps-5v-3a)
10. [Checklist Akhir Verifikasi Sebelum Menyalakan Listrik PLN 220V](#10-checklist-akhir-verifikasi-sebelum-menyalakan-listrik-pln-220v)

---

## ⚡ 1. Prinsip Fisik Distribusi Daya Eksternal SMPS 5V 3A

Berbeda dengan mode USB Laptop di mana daya 5V dipasok dari port Micro-USB ESP32, pada mode ini sumber energi 5 Volt disuplai langsung oleh **Power Supply Switching (SMPS) Mean Well / Industrial 5V 3A (15 Watt)**:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 🔴 REL COMMON LINE +5V (Daya Utama)                                                                    │
│    • Sumber Daya : Kabel Positif (+) dari Terminal V+ PSU SMPS 5V 3A                                    │
│    • Beban Utama : - Pin 5V / VIN ESP-32S (Menerima setrum 5V untuk menghidupkan mikrokontroler)       │
│                    - Pin 1 (VIN) Modem 4G LTE SIMCom A7670C (Menerima setrum 5V untuk pemancar radio)   │
│    • Filter Daya : - Kaki Positif (+) Elco C1 (100uF 16V)                                              │
│                    - Kaki 1 Mylar Hijau C2 (100nF / 2A104J)                                            │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 🔵 REL COMMON GROUND / GND BERSAMA (Titik Nol Volt Acuan Sistem)                                       │
│    • Sumber Ground : Kabel Negatif (-) dari Terminal V- / COM PSU SMPS 5V 3A                           │
│    • Titik Kumpul  : Menghubungkan SELURUH GND perangkat (ESP32, Modem, MAX485, 3x IR, RTC, C1, C2)  │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 🟠 REL COMMON LINE +3.3V (Daya Sensor & Logika dari Regulator Internal ESP32)                          │
│    • Sumber Daya : Pin 3.3V ESP-32S (Regulator linear internal ESP32 menurunkan 5V menjadi 3.3V presisi)│
│    • Beban Sensor: - VCC Modul Converter MAX485 XY-017                                                 │
│                    - VIN Ketiga Sensor Suhu MLX90614 (Fasa R, S, T)                                    │
│                    - VCC Modul Jam RTC DS3231                                                          │
│                    - Kaki 1 Resistor Pull-up R1 (4.7k ke SCL) & Kaki 1 Resistor R2 (4.7k ke SDA)       │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 💡 2. Pembedahan Tuntas: Konsep "Sebelum vs Sesudah" Kapasitor Buffer 5V

Meskipun PSU SMPS sanggup mengeluarkan arus hingga 3 Ampere, kabel penghubung dari PSU ke breadboard memiliki hambatan kawat (*induktansi*). 
* Saat modem 4G mentransmisikan paket data ke tower BTS seluler, pemancar RF menyedot lonjakan arus hingga **2 Ampere dalam waktu 10 mikrodetik**.
* Jika lonjakan ini tidak diredam, tegangan 5V akan anjlok sesaat (*voltage dip* ke bawah 4.3V), menyebabkan ESP32 tiba-tiba restart / bootloop (*Brownout Detector Was Triggered*).
* **Kapasitor C1 (100uF Elco)** berfungsi sebagai tandon penyimpan muatan besar, sedangkan **C2 (100nF Mylar)** membuang derau frekuensi tinggi.

### 🔌 Analogi Stopkontak Listrik (Mengapa Posisi Colokan Bebas):
Di sepanjang Rel Merah (+5V) dan Rel Biru (GND) breadboard, lempengan tembaga di dalamnya adalah **satu kesatuan logam utuh tanpa jeda**.
* Apakah kabel dari PSU dicolokkan sebelum kapasitor?
* Apakah kabel ke modem dicolokkan sesudah kapasitor?
* **JAWABAN: BEBAS DAN TIDAK BERPENGARUH!**
* Karena dipasang secara **PARALEL**, di lubang nomor berapa pun kabel VIN Modem dan kaki kapasitor dicolokkan di rel merah itu, listriknya sudah otomatis terhubung dan terproteksi oleh kapasitor secara instan!

---

## 🔬 3. Analisis Konfigurasi Kapasitor C1 & C2 (Metode Pascol vs Metode Direct)

Ada dua opsi penancapan kapasitor buffer di atas breadboard:

```text
               ┌─────────────────────────────────────────────────────────┐
               │ OPSI A: METODE PASCOL (Menggunakan Kolom Tengah h25/g25)│
               └─────────────────────────────────────────────────────────┘
Rel Merah (+) Atas : [Lubang 1: V+ PSU] ── [Lubang 2: Kaki + Elco C1] ── [Lubang 3: Kaki 1 Mylar C2] ── [Lubang 4: 5V ESP] ── [Lubang 6: VIN Modem]
                                                   │                               │
                                         (Kaki Panjang Melengkung)       (Kaki 1 Mylar Melengkung)
                                                   │                               │
Kolom Baris h      :                              h25                             h26
                                                   │ (Tersambung Vertikal)         │ (Tersambung Vertikal)
Kolom Baris g      :                              g25                             g26
                                                   │                               │
                                          [Kabel Jumper Hitam]            [Kabel Jumper Hitam]
                                                   │                               │
                                                   ▼                               ▼
Rel Biru (-) Atas  : [Lubang 1: V- PSU] ── [Lubang 2: Terima Jumper] ─── [Lubang 3: Terima Jumper] ── [Lubang 4: GND ESP] ── [Lubang 6: GND Modem]

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

               ┌─────────────────────────────────────────────────────────┐
               │ OPSI B: METODE DIRECT (Langsung Menyeberang Rel Merah-Biru)│
               └─────────────────────────────────────────────────────────┘
Rel Merah (+) Atas : [Lubang 1: V+ PSU] ── [Lubang 2: Kaki + Elco C1] ── [Lubang 3: Kaki 1 Mylar C2] ── [Lubang 4: 5V ESP] ── [Lubang 6: VIN Modem]
                                                   │                               │
                                             (Kaki Positif)                  (Kaki 1 Mylar)
                                              Kapasitor C1                    Kapasitor C2
                                             (Kaki Negatif)                  (Kaki 2 Mylar)
                                                   │                               │
Rel Biru (-) Atas  : [Lubang 1: V- PSU] ── [Lubang 2: Kaki - Elco C1] ── [Lubang 3: Kaki 2 Mylar C2] ── [Lubang 4: GND ESP] ── [Lubang 6: GND Modem]
```

### Kesimpulan Pemilihan Opsi:
* **Opsi A (Metode Pascol):** Kaki negatif masuk ke baris `h`, disambung dari baris `g` menggunakan jumper ke Rel Biru GND. Secara elektronika **100% BENAR dan AMAN**.
* **Opsi B (Metode Direct):** Kaki kapasitor langsung menancap dari Rel Merah ke Rel Biru di lubang yang berdampingan tanpa kabel jumper tambahan. **Lebih ringkas dan hemat kabel**.
* **Panduan Polaritas Fisik:**
  * **Elco C1 (100uF):** Kaki panjang (`+`) wajib ke Rel Merah, kaki pendek dengan tanda sablon strip putih (`-`) wajib ke Rel Biru GND.
  * **Mylar C2 (100nF `2A104J`):** Non-polar, orientasi kaki bebas bolak-balik.

---

## ⚡ 4. Konsep Common Ground Bersama Seluruh Sistem (0 Volt Acuan)

* Ambil 1 kabel jumper hitam panjang: Colokkan dari Rel Biru Atas (misal Lubang 5) ke Rel Biru Bawah (misal Lubang 1).
* **Mengapa Sangat Krusial?**
  * Sinyal serial UART (Modem dan RS485) serta sinyal I2C (Sensor IR dan RTC) mengukur tegangan HIGH/LOW terhadap titik acuan **0 Volt (Ground)**.
  * Jika Ground atas dan Ground bawah tidak terhubung kawat jumper, sinyal logika akan mengambang (*floating ground*), mengakibatkan komunikasi serial korup dan sensor gagal terdeteksi di bus I2C.

---

## 🔌 5. Pembedahan Tuntas: Resistor Pull-up R1 & R2 (4.7kΩ) pada Bus I2C Kolom 30 & 31

Kabel sinyal I2C memerlukan resistor penarik tegangan ke **+3.3V**:
1. **Resistor R1 (4.7kΩ - Kuning, Ungu, Merah, Emas):**
   * **Kaki 1:** Tancapkan di **Rel Merah Bawah (+3.3V)**.
   * **Kaki 2:** Tancapkan di lubang **`f30`** (Kolom Terminal Bus SCL).
2. **Resistor R2 (4.7kΩ - Kuning, Ungu, Merah, Emas):**
   * **Kaki 1:** Tancapkan di **Rel Merah Bawah (+3.3V)**.
   * **Kaki 2:** Tancapkan di lubang **`f31`** (Kolom Terminal Bus SDA).
3. **Penyambungan Seluruh Perangkat ke Terminal Kolom 30 & 31:**
   * **Kolom 30 (Jalur SCL Bersama):**
     * `f30` $ightarrow$ Kaki 2 Resistor R1
     * `g30` $ightarrow$ Kabel dari GPIO 22 ESP-32S (SCL Master)
     * `h30` $ightarrow$ Kabel SCL Sensor Suhu IR Fasa R
     * `i30` $ightarrow$ Kabel SCL Sensor Suhu IR Fasa S
     * `j30` $ightarrow$ Kabel SCL Sensor Suhu IR Fasa T
   * **Kolom 31 (Jalur SDA Bersama):**
     * `f31` $ightarrow$ Kaki 2 Resistor R2
     * `g31` $ightarrow$ Kabel dari GPIO 21 ESP-32S (SDA Master)
     * `h31` $ightarrow$ Kabel SDA Sensor Suhu IR Fasa R
     * `i31` $ightarrow$ Kabel SDA Sensor Suhu IR Fasa S
     * `j31` $ightarrow$ Kabel SDA Sensor Suhu IR Fasa T

---

## 📶 6. Pembedahan Seluruh Pin Modul Lainnya (Modem, MAX485, IR Sensor, & RTC)

### A. Modem 4G LTE SIMCom A7670C:
* **Pin 1 (VIN):** Kabel jumper ke **Rel Merah Atas Lubang 6** (+5V Bersih dari PSU).
* **Pin 2 (GND):** Kabel jumper ke **Rel Biru Atas Lubang 6** (GND Bersama).
* **Pin 3 (TXD):** Kabel jumper langsung ke **GPIO 14 (RX1)** ESP-32S.
* **Pin 4 (RXD):** Kabel jumper langsung ke **GPIO 27 (TX1)** ESP-32S.
* **Pin 5 (PWK):** Kabel jumper langsung ke **GPIO 12** ESP-32S.

### B. Modul Converter RS485 MAX485 XY-017:
* **VCC:** Kabel jumper ke **Rel Merah Bawah (+3.3V)**.
* **GND:** Kabel jumper ke **Rel Biru Bawah (GND)**.
* **RO:** Kabel jumper langsung ke **GPIO 16 (RX2)** ESP-32S.
* **DI:** Kabel jumper langsung ke **GPIO 17 (TX2)** ESP-32S.
* **DE & RE:** Dijumper jadi satu kawat, lalu colokkan ke **GPIO 4** ESP-32S.
* **A+ (D+):** Hubungkan ke **Terminal A** KWH Meter Fort FCN3000.
* **B- (D-):** Hubungkan ke **Terminal B** KWH Meter Fort FCN3000.

### C. 3x Sensor Suhu IR MLX90614 (Fasa R, S, T):
* **VIN Ketiga Sensor:** Satukan ke **Rel Merah Bawah (+3.3V)**.
* **GND Ketiga Sensor:** Satukan ke **Rel Biru Bawah (GND)**.
* **SCL Sensor (R, S, T):** Tancapkan berturut-turut di `h30`, `i30`, `j30`.
* **SDA Sensor (R, S, T):** Tancapkan berturut-turut di `h31`, `i31`, `j31`.

### D. Modul Jam Presisi RTC DS3231 (Kesiapan):
* **VCC:** Colokkan ke **Rel Merah Bawah (+3.3V)**.
* **GND:** Colokkan ke **Rel Biru Bawah (GND)**.
* **SCL:** Jumper paralel ke Kolom 30 (Terminal Bus SCL).
* **SDA:** Jumper paralel ke Kolom 31 (Terminal Bus SDA).

---

## 🗺️ 7. Skema Visual Menyeluruh Tata Letak Breadboard Mode PSU 5V 3A

```text
======================= [ REL ATAS BREADBOARD : DAYA UTAMA 5V & MODEM 4G ] =====================

Rel Merah (+) : [Kabel V+ PSU 5V] ── [Pin 5V/VIN ESP32] ── [Kaki + Elco C1] ── [Kaki 1 Mylar C2] ── [VIN Modem]
                      ▲                     ▲                     ▲                   ▲                 ▲
                      │                     │                     │                   │                 │
              (Input PSU 5V 3A)      (Daya Masuk ESP32)     (Kaki Panjang)      (Bebas Polar)     (Daya Modem)
────────────────────────────────────────────────────────────────────────────────────────────────────────────
Rel Biru (-)  : [Kabel V- PSU GND] ── [Pin GND ESP32] ─── [Kaki - Elco C1] ── [Kaki 2 Mylar C2] ── [GND Modem]
(GND Utama)           ▲                     ▲                     ▲                   ▲                 ▲
                      │                     │               (Garis Putih -)     (Bebas Polar)           │
                      ├─────────────────────┴─────────────────────┴───────────────────┴─────────────────┘
                      ▼
            [KABEL JUMPER GROUND] ──► (Menghubungkan Rel Biru Atas ke Rel Biru Bawah)
                      ▼
======================= [ REL BAWAH BREADBOARD : DAYA SENSOR 3.3V & GND ] =======================

Rel Biru (-)  : [Terima Jumper] ── [GND Sensor R] ── [GND Sensor S] ── [GND Sensor T] ── [GND MAX485] ── [GND RTC]
(GND Bawah)           ▲                  ▲                 ▲                 ▲                ▲            ▲
                      └──────────────────┴─────────────────┴─────────────────┴────────────────┴────────────┘
────────────────────────────────────────────────────────────────────────────────────────────────────────────
Rel Merah (+) : [Colok 3V3 ESP32] ── [Kaki 1 R1] ── [Kaki 1 R2] ── [VCC 3x Sensor] ── [VCC MAX485] ── [VCC RTC]
(+3.3V Bawah)         ▲                  ▲              ▲                ▲                 ▲               ▲
                      │             (Pull-up SCL)  (Pull-up SDA)   (Daya 3x IR)      (Daya RS485)    (Daya Jam)
                      └──────────────────┴──────────────┴────────────────┴─────────────────┴───────────────┘

======================= [ KOLOM TERMINAL DATA I2C (TENGAH BAWAH) ] ==============================

             KOLOM 30 (TERMINAL BUS SCL)             KOLOM 31 (TERMINAL BUS SDA)
             ═══════════════════════════             ═══════════════════════════
       f30 : [ Kaki 2 Resistor R1 (4.7k)     ] f31 : [ Kaki 2 Resistor R2 (4.7k)     ]
       g30 : [ Kabel ESP32 GPIO 22 (SCL)     ] g31 : [ Kabel ESP32 GPIO 21 (SDA)     ]
       h30 : [ Kabel SCL Sensor Fasa R       ] h31 : [ Kabel SDA Sensor Fasa R       ]
       i30 : [ Kabel SCL Sensor Fasa S       ] i31 : [ Kabel SDA Sensor Fasa S       ]
       j30 : [ Kabel SCL Sensor Fasa T       ] j31 : [ Kabel SDA Sensor Fasa T       ]
```

---

## 🛠️ 8. Panduan Langkah Demi Langkah Perakitan Fisik Sistem Penuh

*(Pastikan steker AC PLN 220V dari Power Supply SMPS dalam keadaan mati/belum dicolokkan ke stopkontak tembok!)*

### 🔹 Langkah 1: Hubungkan PSU SMPS 5V 3A ke Rel Atas Breadboard
1. Ambil kabel output positif (**V+**) dari PSU 5V 3A $ightarrow$ Colokkan ke **Rel Merah (+) Atas Lubang 1**.
2. Ambil kabel output negatif (**V- / COM**) dari PSU 5V 3A $ightarrow$ Colokkan ke **Rel Biru (-) Atas Lubang 1**.

### 🔹 Langkah 2: Pasang Kapasitor Buffer C1 & C2
1. Pasang Kapasitor Elco 100uF 16V (`C1`):
   * Kaki (+) panjang di **Rel Merah (+) Atas Lubang 2**.
   * Kaki (-) pendek di **Rel Biru (-) Atas Lubang 2** *(atau via baris `h25`/`g25`)*.
2. Pasang Kapasitor Mylar 100nF (`C2`):
   * Kaki 1 di **Rel Merah (+) Atas Lubang 3**.
   * Kaki 2 di **Rel Biru (-) Atas Lubang 3** *(atau via baris `h26`/`g26`)*.

### 🔹 Langkah 3: Salurkan Daya ke ESP-32S & Aktifkan Rel 3.3V
1. Tancapkan modul **ESP-32S** di parit tengah sisi kiri breadboard.
2. Ambil 1 kabel jumper: Colokkan dari **Rel Merah (+) Atas Lubang 4** $ightarrow$ ke pin **5V / VIN ESP-32S**.
3. Ambil 1 kabel jumper: Colokkan dari **Rel Biru (-) Atas Lubang 4** $ightarrow$ ke pin **GND ESP-32S**.
4. Ambil 1 kabel jumper: Colokkan dari pin **3V3 ESP-32S** $ightarrow$ ke **Rel Merah (+) Bawah Lubang 1**.

### 🔹 Langkah 4: Satukan Common Ground
1. Ambil 1 kabel jumper hitam panjang:
2. Colokkan dari **Rel Biru (-) Atas Lubang 5** $ightarrow$ ke **Rel Biru (-) Bawah Lubang 1**.

### 🔹 Langkah 5: Pasang Resistor Pull-up R1 & R2
1. Pasang Resistor R1 (4.7kΩ): Kaki 1 di **Rel Merah Bawah (+3.3V)**, Kaki 2 di lubang **`f30`**.
2. Pasang Resistor R2 (4.7kΩ): Kaki 1 di **Rel Merah Bawah (+3.3V)**, Kaki 2 di lubang **`f31`**.
3. Hubungkan ESP32 I2C:
   * GPIO 22 ESP32 $ightarrow$ tancap di **`g30`** (SCL).
   * GPIO 21 ESP32 $ightarrow$ tancap di **`g31`** (SDA).

### 🔹 Langkah 6: Pasang 3x Sensor Suhu IR MLX90614 & RTC
1. Seluruh kabel **VIN** sensor & RTC $ightarrow$ tancapkan ke **Rel Merah Bawah (+3.3V)**.
2. Seluruh kabel **GND** sensor & RTC $ightarrow$ tancapkan ke **Rel Biru Bawah (GND)**.
3. Sambungkan kabel SCL sensor ke `h30` (R), `i30` (S), `j30` (T).
4. Sambungkan kabel SDA sensor ke `h31` (R), `i31` (S), `j31` (T).

### 🔹 Langkah 7: Pasang Modem 4G LTE SIMCom A7670C
1. Kabel VIN Modem $ightarrow$ Colokkan ke **Rel Merah (+) Atas Lubang 6**.
2. Kabel GND Modem $ightarrow$ Colokkan ke **Rel Biru (-) Atas Lubang 6**.
3. Kabel TXD Modem $ightarrow$ Colokkan langsung ke pin **GPIO 14 (RX1)** ESP-32S.
4. Kabel RXD Modem $ightarrow$ Colokkan langsung ke pin **GPIO 27 (TX1)** ESP-32S.
5. Kabel PWK Modem $ightarrow$ Colokkan langsung ke pin **GPIO 12** ESP-32S.
6. Pasang antena 4G dan Nano-SIM Indosat M2M Jasper.

### 🔹 Langkah 8: Pasang Converter RS485 MAX485 XY-017 ke KWH Meter
1. Pin **VCC** MAX485 $ightarrow$ Rel Merah Bawah (+3.3V).
2. Pin **GND** MAX485 $ightarrow$ Rel Biru Bawah (GND).
3. Pin **RO** MAX485 $ightarrow$ GPIO 16 (RX2) ESP-32S.
4. Pin **DI** MAX485 $ightarrow$ GPIO 17 (TX2) ESP-32S.
5. Pin **DE & RE** MAX485 $ightarrow$ Satukan kawatnya, colokkan ke GPIO 4 ESP-32S.
6. Terminal baut **A+** $ightarrow$ Hubungkan ke Terminal A KWH Meter Fort FCN3000.
7. Terminal baut **B-** $ightarrow$ Hubungkan ke Terminal B KWH Meter Fort FCN3000.

---

## 📋 9. Tabel Master Pinout Colokan Lubang Breadboard (Mode PSU SMPS 5V 3A)

| No | Modul / Komponen | Pin Modul | Posisi Fisik di Breadboard | Keterangan & Fungsi |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **PSU SMPS 5V 3A** | Terminal V+ (+) | Rel Merah (+) Atas Lubang 1 | Pasokan Daya 5V 3A (15 Watt) utama |
| 2 | | Terminal V- (-) | Rel Biru (-) Atas Lubang 1 | Pasokan Ground Utama Sistem |
| 3 | **ESP-32S DevKit** | `5V / VIN` | Rel Merah (+) Atas Lubang 4 | Menerima daya 5V dari PSU SMPS |
| 4 | | `GND` | Rel Biru (-) Atas Lubang 4 | Menghubungkan ground ESP32 ke PSU |
| 5 | | `3V3` | Rel Merah (+) Bawah Lubang 1 | Menyuplai tegangan teratur 3.3V ke sensor |
| 6 | | `GPIO 14` | Langsung ke Pin 3 (TXD) Modem A7670C | UART1 RX (Menerima respon modem) |
| 7 | | `GPIO 27` | Langsung ke Pin 4 (RXD) Modem A7670C | UART1 TX (Mengirim AT Command ke modem) |
| 8 | | `GPIO 12` | Langsung ke Pin 5 (PWK) Modem A7670C | Pulsa kendali power on/off modem 4G |
| 9 | | `GPIO 16` | Langsung ke Pin RO Modul MAX485 | UART2 RX (Menerima data frame Modbus) |
| 10 | | `GPIO 17` | Langsung ke Pin DI Modul MAX485 | UART2 TX (Mengirim request Modbus) |
| 11 | | `GPIO 4` | Langsung ke Pin DE & RE Modul MAX485 | Flow control arah alir RS485 |
| 12 | | `GPIO 22` | Kolom 30 Lubang `g30` | Master I2C Clock (SCL) |
| 13 | | `GPIO 21` | Kolom 31 Lubang `g31` | Master I2C Data (SDA) |
| 14 | **Elco C1 (100uF)** | Kaki (+) Panjang | Rel Merah (+) Atas Lubang 2 | Tandon arus 2A peredam lonjakan daya |
| 15 | | Kaki (-) Pendek | Rel Biru (-) Atas Lubang 2 (atau `h25` ke GND) | Ground tandon arus (sablon garis putih `-`) |
| 16 | **Mylar C2 (100nF)**| Kaki 1 | Rel Merah (+) Atas Lubang 3 | Filter noise frekuensi tinggi |
| 17 | | Kaki 2 | Rel Biru (-) Atas Lubang 3 (atau `h26` ke GND) | Ground filter noise (non-polar bebas) |
| 18 | **Modem A7670C** | `VIN` | Rel Merah (+) Atas Lubang 6 | Asupan daya 5V bersih terfilter |
| 19 | | `GND` | Rel Biru (-) Atas Lubang 6 | Ground modem bersama |
| 20 | **Jumper Common GND**| Kawat Hitam | Rel Biru Atas Lubang 5 $ightarrow$ Rel Biru Bawah Lubang 1 | Menyatukan Ground 0V seluruh sistem |
| 21 | **Resistor R1 (4.7k)**| Kaki 1 | Rel Merah (+) Bawah (+3.3V) | Tarikan tegangan HIGH ke 3.3V |
| 22 | | Kaki 2 | Kolom 30 Lubang `f30` | Terhubung ke seluruh jalur SCL |
| 23 | **Resistor R2 (4.7k)**| Kaki 1 | Rel Merah (+) Bawah (+3.3V) | Tarikan tegangan HIGH ke 3.3V |
| 24 | | Kaki 2 | Kolom 31 Lubang `f31` | Terhubung ke seluruh jalur SDA |
| 25 | **Sensor IR Fasa R** | `VIN` | Rel Merah (+) Bawah (+3.3V) | Asupan daya sensor 3.3V |
| 26 | | `GND` | Rel Biru (-) Bawah (GND) | Ground sensor |
| 27 | | `SCL` | Kolom 30 Lubang `h30` | Sinyal Clock I2C Fasa R (`0x5A`) |
| 28 | | `SDA` | Kolom 31 Lubang `h31` | Sinyal Data I2C Fasa R (`0x5A`) |
| 29 | **Sensor IR Fasa S** | `VIN` | Rel Merah (+) Bawah (+3.3V) | Asupan daya sensor 3.3V |
| 30 | | `GND` | Rel Biru (-) Bawah (GND) | Ground sensor |
| 31 | | `SCL` | Kolom 30 Lubang `i30` | Sinyal Clock I2C Fasa S (`0x5B`) |
| 32 | | `SDA` | Kolom 31 Lubang `i31` | Sinyal Data I2C Fasa S (`0x5B`) |
| 33 | **Sensor IR Fasa T** | `VIN` | Rel Merah (+) Bawah (+3.3V) | Asupan daya sensor 3.3V |
| 34 | | `GND` | Rel Biru (-) Bawah (GND) | Ground sensor |
| 35 | | `SCL` | Kolom 30 Lubang `j30` | Sinyal Clock I2C Fasa T (`0x5C`) |
| 36 | | `SDA` | Kolom 31 Lubang `j31` | Sinyal Data I2C Fasa T (`0x5C`) |
| 37 | **MAX485 XY-017** | `VCC` | Rel Merah (+) Bawah (+3.3V) | Asupan daya converter RS485 |
| 38 | | `GND` | Rel Biru (-) Bawah (GND) | Ground converter RS485 |
| 39 | | `A+ (D+)` | Terminal A KWH Meter Fort FCN3000 | Kabel transmisi diferensial data positif |
| 40 | | `B- (D-)` | Terminal B KWH Meter Fort FCN3000 | Kabel transmisi diferensial data negatif |

---

## 🔍 10. Checklist Akhir Verifikasi Sebelum Menyalakan Listrik PLN 220V

Lakukan pemeriksaan menyeluruh sebelum menyalakan saklar stopkontak PLN 220V untuk adaptor/PSU SMPS:
1. [ ] **Verifikasi Output Tegangan PSU:** Dengan multimeter, pastikan tegangan antara kabel V+ dan V- tepat berada di 5.0V - 5.2V DC dan kabel tidak terbalik.
2. [ ] **Verifikasi Keterpisahan Rel Tegangan:** Pastikan Rel Merah Atas (+5V) dan Rel Merah Bawah (+3.3V) tidak bersentuhan sedikit pun.
3. [ ] **Verifikasi Polaritas Elco C1:** Pastikan kaki sisi sablon garis putih minus (`-`) tertancap di Rel Biru GND, bukan di Rel Merah.
4. [ ] **Verifikasi Jumper Common Ground:** Pastikan Rel Biru Atas dan Rel Biru Bawah terhubung kuat dengan kawat jumper.
5. [ ] **Verifikasi Resistor Pull-Up:** Pastikan kedua resistor 4.7kΩ terpasang dari Rel Merah Bawah (+3.3V) ke Kolom 30 dan 31.
6. [ ] **Verifikasi Sambungan RS485:** Pastikan kabel A+ dan B- terpasang kencang di terminal KWH Meter Fort FCN3000.

---

## 🛠️ 11. Spesifikasi Fabrikasi PCB GAPIN Rev 2 & Transisi ke Board Permanen

Setelah pengujian di breadboard selesai dan tervalidasi, rangkaian dipindahkan ke PCB permanen **GAPIN Rev 2** dengan parameter desain yang telah diaudit:

1. **Kompatibilitas ESP32-WROOM-32U vs ESP-32S:**
   * **Pinout Identik:** Seluruh pemetaan pin sinyal (I2C GPIO 21/22, UART1 Modem GPIO 14/27/12, UART2 RS485 GPIO 16/17/4) 100% identik antara ESP-32S dan ESP32-WROOM-32U.
   * **Antena Eksternal IPEX/U.FL:** ESP32-WROOM-32U memiliki konektor antena eksternal IPEX. Untuk sistem GAPIN, antena WiFi/BLE ESP32 tidak wajib dipasang karena seluruh transmisi telemetri SCADA berjalan lewat modem 4G LTE SIMCom A7670C.
   * **Pitch Socket Fisik:** Jarak baris header kiri (`J5`) ke kanan (`J6`) dikunci tepat pada **$25.40\text{ mm}$ ($1.00\text{ inch}$)** untuk DevKit 38-Pin.
2. **Modul MAX485 Transceiver:**
   * Jarak header TTL (`J3`) ke BUS (`J10`) dikunci tepat pada **$41.00\text{ mm}$ ($4.1\text{ cm}$)**.
3. **Modul RTC DS3231 4-Pin:**
   * Menggunakan footprint 4-pin vertikal: `Pin 1: SCL` $\rightarrow$ `Pin 2: SDA` $\rightarrow$ `Pin 3: +3.3V` $\rightarrow$ `Pin 4: GND`.
4. **Parameter DFM (Design for Manufacturing) Solder Manual:**
   * Diameter Pad Tembaga: **$1.95\text{ mm}$**
   * Diameter Lubang Bor (*Drill*): **$1.15\text{ mm}$** (ramah mata bor $1.0\text{ mm} - 1.1\text{ mm}$ etsa lokal).
   * Lebar Jalur Rel Daya (+5V & GND): **$1.20\text{ mm}$** (anti-drop voltage transmisi 4G 2A).
   * Teardrops & Fillet: Aktif di seluruh pad dan percabangan T-junction untuk mencegah pad terkelupas (*pad lifting*).
   * Status DRC KiCad 10: **0 Unconnected, 0 Shorts, 0 Footprint Errors**.

