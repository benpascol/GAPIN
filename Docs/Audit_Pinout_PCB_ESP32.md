# 🔍 Audit Pinout Fisik ESP-32S vs Skematik & Layout PCB GAPIN

Dokumen ini memuat hasil audit forensik menyeluruh yang membandingkan **Papan Fisik ESP-32S (38-Pin)**, **Skematik KiCad (`DesainPCB.kicad_sch`)**, dan **Layout Jalur PCB (`DesainPCB.kicad_pcb`)**.

---

## 📌 1. Tabel Audit Deretan Kaki Kiri (`J5` - ESP_LEFT)

Urutan dihitung dari ujung atas (dekat antena) ke ujung bawah (dekat port Micro-USB):

| No. Kaki Fisik | Label Sablon ESP-32S |   Fungsi Pin / GPIO    | Koneksi Net di KiCad | Keterangan & Status Kesesuaian                          |
| :------------: | :------------------: | :--------------------: | :------------------: | :------------------------------------------------------ |
|     **1**      |        `3V3`         |     Power Out 3.3V     |       `+3.3V`        | ✅ **SEMPURNA** (Suplai daya 3.3V ke Sensor IR & RTC)   |
|     **2**      |         `EN`         |  Chip Enable / Reset   |        _[NC]_        | ✅ **BENAR** (Tidak terhubung ke modul luar)            |
|     **3**      |     `SW` / `VP`      |  GPIO 36 (Input Only)  |        _[NC]_        | ✅ **BENAR**                                            |
|     **4**      |     `5VN` / `VN`     |  GPIO 39 (Input Only)  |        _[NC]_        | ✅ **BENAR**                                            |
|     **5**      |        `P34`         |  GPIO 34 (Input Only)  |        _[NC]_        | ✅ **BENAR**                                            |
|     **6**      |        `P35`         |  GPIO 35 (Input Only)  |        _[NC]_        | ✅ **BENAR**                                            |
|     **7**      |        `P32`         |        GPIO 32         |        _[NC]_        | ✅ **BENAR**                                            |
|     **8**      |        `P33`         |        GPIO 33         |        _[NC]_        | ✅ **BENAR**                                            |
|     **9**      |        `P25`         |        GPIO 25         |        _[NC]_        | ✅ **BENAR**                                            |
|     **10**     |        `P26`         |        GPIO 26         |        _[NC]_        | ✅ **BENAR**                                            |
|     **11**     |      **`P27`**       | **GPIO 27 (UART1 TX)** |   **`/MODEM_TX`**    | ✅ **SEMPURNA** (Tersambung ke Pin 4 RXD Modem 4G)      |
|     **12**     |      **`P14`**       | **GPIO 14 (UART1 RX)** |   **`/MODEM_RX`**    | ✅ **SEMPURNA** (Tersambung ke Pin 3 TXD Modem 4G)      |
|     **13**     |      **`P12`**       |      **GPIO 12**       |        _[NC]_        | ⚠️ **POIN KOREKSI 1:** Sambungkan ke **`MODEM_POWER`**  |
|     **14**     |      **`GND`**       |         Ground         |      **`GND`**       | ✅ **SEMPURNA** (Tersambung ke Ground Plane bersama)    |
|     **15**     |        `P13`         |        GPIO 13         |        _[NC]_        | ✅ **BENAR**                                            |
|     **16**     |        `SD2`         |   GPIO 9 (Flash SPI)   |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                             |
|     **17**     |        `SD3`         |  GPIO 10 (Flash SPI)   |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                             |
|     **18**     |        `CMD`         |  GPIO 11 (Flash SPI)   |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                             |
|     **19**     |       **`5V`**       | **VIN (Power Input)**  |      **`+5V`**       | ✅ **SEMPURNA** (Input 5V dari PSU SMPS 5V 3A via `J9`) |

---

## 📌 2. Tabel Audit Deretan Kaki Kanan (`J6` - ESP_RIGHT)

Urutan dihitung dari ujung atas (dekat antena) ke ujung bawah (dekat port Micro-USB):

| No. Kaki Fisik | Label Sablon ESP-32S |   Fungsi Pin / GPIO    | Koneksi Net di KiCad | Keterangan & Status Kesesuaian                        |
| :------------: | :------------------: | :--------------------: | :------------------: | :---------------------------------------------------- |
|     **1**      |        `GND`         |         Ground         |        _[NC]_        | ✅ **BENAR**                                          |
|     **2**      |        `P23`         |        GPIO 23         |        _[NC]_        | ✅ **BENAR**                                          |
|     **3**      |      **`P22`**       | **GPIO 22 (I2C SCL)**  |    **`/I2C_SCL`**    | ✅ **SEMPURNA** (SCL 3x Sensor IR & RTC + Pull-up R1) |
|     **4**      |         `TX`         |   GPIO 1 (UART0 TX)    |        _[NC]_        | ✅ **BENAR** (Jalur USB Laptop, wajib kosong)         |
|     **5**      |         `RX`         |   GPIO 3 (UART0 RX)    |        _[NC]_        | ✅ **BENAR** (Jalur USB Laptop, wajib kosong)         |
|     **6**      |      **`P21`**       | **GPIO 21 (I2C SDA)**  |    **`/I2C_SDA`**    | ✅ **SEMPURNA** (SDA 3x Sensor IR & RTC + Pull-up R2) |
|     **7**      |        `GND`         |         Ground         |        _[NC]_        | ✅ **BENAR**                                          |
|     **8**      |        `P19`         |        GPIO 19         |        _[NC]_        | ✅ **BENAR**                                          |
|     **9**      |        `P18`         |        GPIO 18         |        _[NC]_        | ✅ **BENAR**                                          |
|     **10**     |         `P5`         |         GPIO 5         |        _[NC]_        | 🔍 Kosongkan jika RS485 dipindah ke Pin 11-13         |
|     **11**     |      **`P17`**       | **GPIO 17 (UART2 TX)** |   **`/RS485_TX`**    | ⚠️ **POIN KOREKSI 2:** Pastikan ke DI Modul MAX485    |
|     **12**     |      **`P16`**       | **GPIO 16 (UART2 RX)** |   **`/RS485_RX`**    | ⚠️ **POIN KOREKSI 2:** Pastikan ke RO Modul MAX485    |
|     **13**     |       **`P4`**       |       **GPIO 4**       |  **`/RS485_DE_RE`**  | ⚠️ **POIN KOREKSI 2:** Sambungkan ke DE/RE MAX485     |
|     **14**     |         `P0`         |   GPIO 0 (Boot Pin)    |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                           |
|     **15**     |         `P2`         |  GPIO 2 (LED Onboard)  |        _[NC]_        | ✅ **BENAR**                                          |
|     **16**     |        `P15`         |        GPIO 15         |        _[NC]_        | ✅ **BENAR**                                          |
|     **17**     |        `SD1`         |   GPIO 8 (Flash SPI)   |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                           |
|     **18**     |        `SD0`         |   GPIO 7 (Flash SPI)   |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                           |
|     **19**     |        `CLK`         |   GPIO 6 (Flash SPI)   |        _[NC]_        | ✅ **BENAR** (Wajib kosong)                           |

---

## 📌 3. Tabel Audit Modul Periferal & Daya

### A. Modem 4G LTE SIMCom A7670C (`J2`)

| Pin Header | Nama Pin Modul | Sambungan Net | Tujuan di ESP32 / Sistem                  |
| :--------: | :------------- | :-----------: | :---------------------------------------- |
|   **1**    | `VIN`          |     `+5V`     | Sumber Daya 5V Langsung dari PSU Utama    |
|   **2**    | `GND`          |     `GND`     | Ground Sistem Bersama                     |
|   **3**    | `TXD`          |  `MODEM_RX`   | Kaki Fisik 12 (`P14` / GPIO 14 RX1 ESP32) |
|   **4**    | `RXD`          |  `MODEM_TX`   | Kaki Fisik 11 (`P27` / GPIO 27 TX1 ESP32) |
|   **5**    | `PEN`          |    _[NC]_     | Kosong                                    |
|   **6**    | `NET`          |    _[NC]_     | Kosong                                    |
|   **7**    | `PWK`          | `MODEM_POWER` | Kaki Fisik 13 (`P12` / GPIO 12 ESP32)     |

### B. Modul Converter MAX485 (`CONVERTER_RS485`)

| Pin Header | Nama Pin Modul |  Sambungan Net  | Tujuan di ESP32 / Sistem                        |
| :--------: | :------------- | :-------------: | :---------------------------------------------- |
|   **1**    | `VCC`          | `+3.3V` / `+5V` | Daya VCC Modul MAX485                           |
|   **2**    | `GND`          |      `GND`      | Ground Sistem Bersama                           |
|   **3**    | `RO`           |   `RS485_RX`    | Kaki Fisik 12 Kanan (`P16` / GPIO 16 RX2 ESP32) |
|   **4**    | `DI`           |   `RS485_TX`    | Kaki Fisik 11 Kanan (`P17` / GPIO 17 TX2 ESP32) |
| **Jumper** | `DE & RE`      |  `RS485_DE_RE`  | Kaki Fisik 13 Kanan (`P4` / GPIO 4 ESP32)       |

### C. 3x Sensor Suhu Infrared MLX90614 & RTC DS3231 (I2C Bus Paralel)

| Pin Sensor                 | Sambungan Net | Keterangan                                             |
| :------------------------- | :-----------: | :----------------------------------------------------- |
| `VIN` (Semua Sensor & RTC) |    `+3.3V`    | Daya 3.3V teregulasi                                   |
| `GND` (Semua Sensor & RTC) |     `GND`     | Ground bersama                                         |
| `SCL` (Semua Sensor & RTC) |   `I2C_SCL`   | Kaki Fisik 3 Kanan (`P22` / GPIO 22) + Pull-up R1 4.7k |
| `SDA` (Semua Sensor & RTC) |   `I2C_SDA`   | Kaki Fisik 6 Kanan (`P21` / GPIO 21) + Pull-up R2 4.7k |

### D. Terminal Daya Utama (`J9`) & Kapasitor Peredam

| Komponen               |         Pin          | Net          | Keterangan                                     |
| :--------------------- | :------------------: | :----------- | :--------------------------------------------- |
| **J9 Terminal Block**  |        Pin 1         | `+5V`        | Input Positif PSU 5V 3A SMPS                   |
| **J9 Terminal Block**  |        Pin 2         | `GND`        | Input Negatif / Ground PSU                     |
| **C1 (100uF Elco)**    | Pin 1 (+), Pin 2 (-) | `+5V`, `GND` | Buffer daya lonjakan arus 2A saat transmisi 4G |
| **C2 (100nF Keramik)** |     Pin 1, Pin 2     | `+5V`, `GND` | Filter noise frekuensi tinggi                  |

---

## 🎯 4. Rekomendasi Tindak Lanjut pada KiCad:

1. **Di Skematik `DesainPCB.kicad_sch`:**
   - Pindahkan label **`MODEM_POWER`** dari `J6 Pin 12` ke **`J5 Pin 13` (`P12`)**.
   - Di `J6`: Pasang **`RS485_TX` pada Pin 11 (`P17`)**, **`RS485_RX` pada Pin 12 (`P16`)**, dan **`RS485_DE_RE` pada Pin 13 (`P4`)**.
2. **Di Layout `DesainPCB.kicad_pcb`:**
   - Lakukan _Update PCB from Schematic (`F8`)_.
   - Hubungkan jalur tembaga baru untuk `MODEM_POWER` ke Pad 13 header kiri ESP32.
