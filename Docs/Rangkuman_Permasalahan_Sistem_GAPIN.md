# 📊 RANGKUMAN KOMPREHENSIF PERMASALAHAN SISTEM GAPIN
### Gardu Pintar Integrasi Telemetri 4G LTE, KWH Meter 3-Fasa & Sensor Suhu IR
**Dokumentasi Resmi Sinkronisasi Tim: Hardware, Firmware, Software, dan Jaringan**  
*Tanggal Pembaruan:* `05-September-2026`  
*Penyusun:* Tim Pengembang GAPIN (Hardware Engineer, Embedded Firmware, Frontend Web, Mobile Android, & Network)

---

## 🎯 Executive Summary (Ringkasan Eksekutif)

Proyek **GAPIN (Gardu Pintar Integrasi)** telah mencapai tonggak integrasi kritis:
1. **Sisi Hardware:** ESP32 sukses melakukan polling data register Modbus KWH Meter Fort FCN3000 (status `0x00`), membaca 2 dari 3 Sensor Suhu IR MLX90614 (Fasa R & Fasa T), membaca modul RTC DS3231, dan mengendalikan modem 4G LTE SIMCom A7670C.
2. **Sisi Software:** Webapp Next.js dan Aplikasi Android Jetpack Compose telah berhasil dirombak ke **Official Bright PLN Corporate Theme** (Putih, Biru PLN `#005999`, Kuning, Merah), dilengkapi modul deserializer payload (`mqttMapper.ts`), serta *hook* Ingestion WebSocket MQTT (`useMqttTelemetry.ts`).

Namun, saat ini pengujian integrasi akhir menghadapi **titik temu tantangan utama (*cross-domain challenge*)** yang harus dipahami secara selaras oleh seluruh anggota tim:
> ⚠️ **Fakta Jaringan Utama:** Kartu SIM fisik **Indosat Cisco Jasper M2M (Prefix 0814)** yang digunakan adalah kartu khusus jaringan privat korporat PLN (Subnet `10.174.124.61`). Kartu ini **memblokir seluruh akses keluar ke Internet Publik** (termasuk broker publik `broker.emqx.io:1883`). Sementara itu, simulasi webapp berhasil karena laptop tim pengembang software menggunakan koneksi Wi-Fi reguler.  
> Oleh karena itu, diperlukan **strategi arsitektur terpadu (Dual-Transport)** agar alat fisik di meja uji dapat mengirimkan data riil ke webapp, sekaligus siap dipasang di gardu distribusi riil PLN.

---

## 🔩 1. Permasalahan Segi HARDWARE (Perangkat Keras & Wiring)

| No | Komponen / Sub-Sistem | Status Terkini | Permasalahan Teknis yang Dihadapi | Akar Masalah (Root Cause) | Solusi & Tindakan |
| :-: | :--- | :-: | :--- | :--- | :--- |
| **1.1** | **Sensor Suhu IR Fasa S (MLX90614 - 0x5B)** | ⚠️ *Belum Terdeteksi* | Pemindaian bus I2C pada SDA (GPIO 21) dan SCL (GPIO 22) mendeteksi Sensor R (`0x5A`), Sensor T (`0x5C`), RTC (`0x68`), dan EEPROM (`0x57`), tetapi **Sensor S (`0x5B`) tidak merespons ACK**. | 1. Kabel jumper di kolom 30/31 breadboard longgar atau salah tancap.<br>2. Alamat EEPROM register `0x2E` sensor belum terprogram permanen ke `0x5B` (masih default `0x5A` sehingga tabrakan alamat). | Periksa fisik kabel jumper di baris $i30$ & $i31$. Jika pengkabelan aman, jalankan skrip pemrogram SMBus EEPROM khusus untuk memverifikasi alamat sensor Fasa S. |
| **1.2** | **Simulasi Beban 3-Fasa KWH Meter** | 🟡 *Uji 1-Fasa Meja* | Pembacaan Modbus RS485 KWH Meter Fort FCN3000 sukses sempurna (Return Code `0x00`), namun nilai tegangan Fasa S & T terbaca `0.0 V` dan arus terbaca `0.0 A`. | Di meja uji (*bench test*), sumber daya AC hanya berasal dari stopkontak PLN 1-fasa 220V yang dihubungkan ke port Fasa R ($U_a$ & $U_n$). Port Fasa S ($U_b$) dan Fasa T ($U_c$) belum teraliri tegangan. | Kondisi normal untuk uji meja. Sistem firmware telah diberi penanda otomatis `[Bench Standby]` jika tegangan fasa $< 10.0	ext{ V}$ agar tidak memicu alarm palsu. |
| **1.3** | **Catu Daya & Lonjakan Arus 4G (Power Budget)** | 🟢 *Stabil (5V 3A)* | Modem 4G LTE A7670C membutuhkan lonjakan arus sesaat (*burst current*) hingga $pprox 2.0	ext{ A}$ saat transmisi sinyal RF ke tower BTS. | Jika catu daya hanya mengandalkan port USB laptop (maks 500mA), ESP32 dan modem akan mengalami *brownout reset* berulang kali. | Menggunakan Power Supply eksternal 5V 3A SMPS terpisah dengan penyatuan ground (*Common Ground*) ke ESP32 dan kapasitor decoupling $1000\mu	ext{F}$ pada rail VCC modem. |
| **1.4** | **Strapping Pin ESP32 (GPIO 12)** | 🟡 *Perlu Prosedur Khusus* | Saat mengunggah (*upload*) firmware baru via PlatformIO, terminal sering tertahan di pesan `Connecting.........`. | Pin GPIO 12 terhubung ke pin Power Key (PWK) modem A7670C. GPIO 12 adalah *strapping pin* pengatur tegangan boot flash internal (VDD_SDIO) ESP32. | Saat muncul titik-titik `Connecting.........`, teknisi wajib menekan dan menahan tombol **`BOOT`** pada board ESP32 selama 1–2 detik hingga proses flashing berjalan. |

---

## 💻 2. Permasalahan Segi FIRMWARE (Logika ESP32 & Driver)

| No | Modul Firmware | Status Terkini | Permasalahan Teknis yang Dihadapi | Akar Masalah (Root Cause) | Solusi & Tindakan |
| :-: | :--- | :-: | :--- | :--- | :--- |
| **2.1** | **Syntax Perintah PING Modem A7670C** | 🟢 *Terselesaikan* | Pengiriman perintah `AT+PING="8.8.8.8"` menghasilkan balasan `ERROR` dari modem. | Modem SIMCom A7670C berbasis chipset ASR1603 **tidak menggunakan sintaks `AT+PING`**, melainkan format standar SIMCom A76XX yaitu **`AT+CPING`**. | Memperbarui fungsi firmware menjadi: `AT+CPING="8.8.8.8",1,4,32,1000` (Destination, Type=IPv4, Count=4, Size=32B, Timeout=1000ms) dengan *live streaming serial response*. |
| **2.2** | **Serial Monitor Passthrough & Line Ending** | 🟢 *Terselesaikan* | Pengguna tidak bisa mengirimkan perintah AT manual melalui Serial Monitor terminal Arduino/PlatformIO. | Modem seluler mewajibkan karakter *Carriage Return* (`\r\n` / CRLF). Serial monitor default sering kali hanya mengirimkan `\n` saja atau *No line ending*, sehingga modem tidak mengeksekusi perintah. | Menambahkan *Interactive Serial Buffer Handler* di fungsi `loop()` yang otomatis merapikan input pengguna dengan penutup `\r\n` sempurna dan menyediakan shortcut (misal ketik `ping`). |
| **2.3** | **Penyelarasan Topik & Identitas Payload** | 🟢 *Terselesaikan* | Awalnya firmware menggunakan topik `pln/gapin/gardu01/telemetry`, sedangkan webapp mendengarkan topik `gapin/gardu/+/telemetry`. | Adanya perbedaan penamaan topik antara tim firmware dan tim webapp sebelum sinkronisasi. | Firmware resmi diselaraskan ke topik: **`gapin/gardu/G01/telemetry`** dengan payload ID **`"id":"G01"`** sehingga otomatis tertangkap oleh *hook* webapp. |
| **2.4** | **Dual-Transport Fallback Architecture** | 🟡 *Dalam Pengembangan* | Firmware saat ini hanya memiliki *state machine* untuk modem seluler A7670C, belum memiliki *fallback* otomatis ke Wi-Fi. | Karena kartu SIM M2M memblokir koneksi ke broker publik luar negeri, hardware meja uji memerlukan jalur sementara untuk mengirim data ke webapp. | Menambahkan modul konektivitas Wi-Fi onboard ESP32 sebagai jembatan (*Wi-Fi Hotspot Bridge*) khusus saat pengujian meja uji ke broker publik EMQX. |

---

## 🌐 3. Permasalahan Segi JARINGAN (Telco, APN & Ingestion Layer)

| No | Parameter Jaringan | Status Terkini | Permasalahan Teknis yang Dihadapi | Akar Masalah (Root Cause) | Solusi & Tindakan |
| :-: | :--- | :-: | :--- | :--- | :--- |
| **3.1** | **Profil Kartu SIM Indosat M2M Cisco Jasper** | 🔴 *Kunci Korporat* | Kartu SIM M2M resmi PLN (Prefix `0814`, ICCID `8962...`) beroperasi di **Private Subnet Kelas A (`10.174.124.61`)**. | Kartu SIM ini dirancang khusus untuk sistem AMR/SCADA PLN yang terisolasi dari internet umum demi keamanan instalasi vital nasional. | Pahami bahwa kartu ini bukan kartu internet reguler, melainkan kartu intranet korporat yang hanya bisa menjangkau gateway internal PLN. |
| **3.2** | **Penolakan APN Publik (`internet`)** | 🔴 *Ditolak BTS Telco* | Saat modem mengirimkan `AT+CGDCONT=1,"IP","internet"`, Base Station operator langsung menolak dengan balasan URC: **`+CGEV: NW PDN DEACT 1`**. | HLR/HSS Indosat mengunci profil IMEI/IMSI kartu M2M agar tidak dapat mengaktifkan APN publik komersial. | Jangan memaksakan APN `internet` pada kartu korporat ini. Gunakan APN bawaan yang dialokasikan (`m2m.indosat.com` atau `indosatgprs`). |
| **3.3** | **Koneksi ke Broker Publik (broker.emqx.io:1883)** | 🔴 *Firewall Telco Block* | Modem gagal terhubung ke broker EMQX dengan kode error: **`+CMQTTCONNECT: 0,3`** (Server Unreachable) dan pencarian DNS gagal dengan kode: **`+CDNSGIP: 0,10`**. | Gateway privat Indosat M2M menutup port 1883 dan rute DNS publik ke server luar negeri (*firewall policy* korporat). | **Solusi Dua Jalur (Kesepakatan Tim):**<br>1. *Meja Uji / Sidang Demo:* Gunakan jalur Wi-Fi Hotspot ESP32 untuk menembus `broker.emqx.io`.<br>2. *Gardu Lapangan:* Hubungkan modem 4G ke Alamat IP Broker Internal PLN (`10.x.x.x`). |

---

## 📱 4. Permasalahan Segi SOFTWARE (Web Dashboard & Android App)

| No | Modul Software | Status Terkini | Permasalahan Teknis yang Dihadapi | Akar Masalah (Root Cause) | Solusi & Tindakan |
| :-: | :--- | :-: | :--- | :--- | :--- |
| **4.1** | **Ketergantungan Data Simulasi (Mock Data Dependency)** | 🟡 *Transisi Live* | Grafik pada Webapp dan Android App masih mengandalkan *local timer generator* (`generateTimeSeriesData()`) saat gardu offline. | Belum tersambungnya aliran data riil dari hardware ESP32 fisik akibat kendala restriksi firewall kartu M2M. | Mengaktifkan *toggle switch* otomatis: jika paket MQTT dari topik `gapin/gardu/G01/telemetry` masuk via `useMqttTelemetry.ts`, webapp langsung mematikan mock data dan beralih 100% ke data live sensor. |
| **4.2** | **Simulator vs Real Hardware Discrepancy** | 🟢 *Tersinkronisasi* | Pengujian webapp sebelumnya berhasil menggunakan `simulator.js` di laptop, sehingga tim software sempat mengira integrasi telemetri sudah tuntas (*false DONE*). | Laptop tim software terhubung ke internet publik via Wi-Fi rumah, sedangkan modul ESP32 di meja uji terhubung via kartu M2M private intranet. | Menyamakan persepsi tim bahwa `simulator.js` adalah alat uji visualisasi staging, sedangkan integrasi hardware riil memerlukan jembatan jaringan khusus. |
| **4.3** | **Tab Analisis Machine Learning (AI Predictive)** | 🟡 *Statis / Mock* | Tab visualisasi deteksi anomali suhu dan beban (Prophet / XGBoost / Isolation Forest) pada webapp masih berupa kurva statis. | Pipeline inferensi model ML backend belum di-deploy ke server komputasi aktif. | Tahap 4 mendatang: Mengintegrasikan microservice Python FastAPI untuk membaca time-series dari broker MQTT dan menghitung *anomaly score* secara real-time. |
| **4.4** | **Redesain Antarmuka Korporat PLN** | 🟢 *Selesai 100%* | Tampilan awal aplikasi berwarna gelap (*dark mode*) yang kurang mencerminkan identitas resmi BUMN PLN. | Penyesuaian standar *Corporate Design Guidelines* PLN. | Webapp dan Android App telah dirombak total menggunakan latar putih bersih, Biru Korporat PLN `#005999`, Kuning petir fasa, dan Merah bahaya. |

---

## 🗺️ 5. Matriks Rencana Aksi Bersama (Action Plan)

Untuk menuntaskan seluruh tantangan di atas secara harmonis, berikut adalah pembagian tugas dan langkah aksi tim:

```mermaid
flowchart TD
    subgraph Hardware_Meja_Uji [Meja Uji Hardware - Pascol]
        HW1[Periksa Fisik Jumper I2C Sensor S Kolom 30/31]
        HW2[Pertahankan Power Supply 5V 3A Common Ground]
        HW3[KWH Meter Siap Ukur Beban Nyata 220V]
    end

    subgraph Firmware_ESP32 [Firmware ESP32 - Pascol & Agent]
        FW1[Sematkan Mode Dual-Transport Wi-Fi Bridge]
        FW2[Kirim Payload G01 ke gapin/gardu/G01/telemetry]
        FW3[Pertahankan Driver AT+CPING & AT+CCLK Jam BTS]
    end

    subgraph Broker_Cloud [Ingestion Layer]
        BRK1[Broker Publik EMQX Staging wss://broker.emqx.io]
        BRK2[IP Broker Internal PLN 10.x.x.x untuk Lapangan]
    end

    subgraph Software_Client [Webapp & Android - Benedicta & Noval]
        SW1[Tangkap Live MQTT via useMqttTelemetry.ts]
        SW2[Petakan ke Gauges & Charts via mqttMapper.ts]
        SW3[Tampilkan Status Sinyal CSQ & Data Quota M2M]
    end

    HW1 --> FW2
    HW3 --> FW2
    FW1 -->|Jalur Bench Test| BRK1
    FW3 -->|Jalur Gardu PLN| BRK2
    BRK1 --> SW1
    SW1 --> SW2
    SW2 --> SW3
```

### Rincian Langkah Segera:
1. **Pemeriksaan Fisik Sensor Fasa S (`0x5B`):** Teknisi memeriksa koneksi kabel jumper I2C di baris 30 dan 31 breadboard agar ketiga sensor suhu R, S, dan T berstatus `READY ✅`.
2. **Aktivasi Wi-Fi Hotspot Bridge pada ESP32:** Menambahkan kredensial Wi-Fi hotspot (laptop/smartphone) pada firmware ESP32 sehingga saat berada di meja uji, ESP32 mempublikasikan data Modbus dan Sensor Suhu riil langsung ke `broker.emqx.io:1883` topik `gapin/gardu/G01/telemetry`.
3. **Verifikasi Webapp Secara Live:** Buka Webapp Next.js di browser laptop. Pastikan banner status koneksi berubah menjadi **`LIVE MQTT CONNECTED`** dan grafik bergerak mengikuti beban stopkontak Fasa R dan sentuhan suhu tangan pada sensor IR.
4. **Persiapan Penyerahan ke PLN:** Dokumentasikan bahwa saat modul dipasang di gardu distribusi, sistem tinggal mengganti target broker dari broker publik EMQX ke alamat IP Broker Internal PLN yang terhubung dengan jaringan kartu Indosat M2M Cisco Jasper tersebut.

---
*Dokumen ini merupakan panduan teknis tunggal (*Single Source of Truth*) proyek GAPIN untuk menyelaraskan tim Hardware, Firmware, Software, dan Jaringan.*
