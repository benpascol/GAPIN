Pengiriman data setiap **30 menit sekali** menghasilkan **48 kali transmisi per hari** atau **1.440 kali transmisi per bulan (30 hari)**.

Berikut adalah simulasi dan perbandingan perhitungan optimasi payload JSON untuk data dari ESP32 (Modbus RS485 + MLX90614 + RTC).

---

### 1. Perbandingan Struktur Payload JSON

Diasumsikan parameter yang dikirim mencakup: ID Perangkat, Waktu (RTC), Suhu Lingkungan & Objek (MLX90614), serta 4 parameter Modbus (Tegangan, Arus, Daya, Status).

#### A. JSON Standar (Unoptimized)

_Nama kunci panjang, timestamp format teks ISO, float tanpa pembulatan._

```json
{
  "device_id": "ESP32_MODBUS_01",
  "timestamp": "2026-09-01 14:30:00",
  "ambient_temperature": 29.354,
  "object_temperature": 37.821,
  "modbus_voltage": 220.65,
  "modbus_current": 4.821,
  "modbus_active_power": 1063.74,
  "modbus_status_code": 0
}
```

- **Ukuran Payload:** **~245 Byte**

#### B. JSON Teroptimasi - Level 1 (Short Keys + Epoch Timestamp)

_Nama kunci disingkat, timestamp integer Unix Epoch, float dibulatkan 1–2 desimal._

```json
{
  "id": "D01",
  "ts": 1788244200,
  "amb": 29.4,
  "obj": 37.8,
  "v": 220.7,
  "i": 4.82,
  "p": 1064,
  "st": 0
}
```

- **Ukuran Payload:** **~88 Byte** (Hemat **64%**)

#### C. JSON Teroptimasi - Level 2 (Array Format / Positional Mapping)

_Struktur data tanpa nama kunci (urutan nilai dipetakan di sisi backend server)._

```json
["D01", 1788244200, 29.4, 37.8, 220.7, 4.82, 1064, 0]
```

- **Ukuran Payload:** **~48 Byte** (Hemat **80%**)

---

### 2. Perhitungan Konsumsi Data Bulanan

Perhitungan total kuota kartu SIM harus memperhitungkan **Payload Data** dan **Overhead Protokol Jaringan** (Header TCP/IP, TLS, dan HTTP/MQTT):

- Jumlah transmisi per bulan:

$$\text{Frekuensi} = 2 \text{ kali/jam} \times 24 \text{ jam} \times 30 \text{ hari} = 1.440 \text{ transmisi/bulan}$$

| Format Payload                   | Ukuran Payload | Estimasi Overhead (HTTP/MQTT + TCP)\* | Total Data / Transmisi | Total Konsumsi Kuota / Bulan |
| -------------------------------- | -------------- | ------------------------------------- | ---------------------- | ---------------------------- |
| **A. JSON Standar**              | ~245 B         | ~350 B                                | ~595 B                 | **~857 KB (0,84 MB)**        |
| **B. JSON Level 1 (Short Keys)** | ~88 B          | ~350 B                                | ~438 B                 | **~630 KB (0,62 MB)**        |
| **C. JSON Level 2 (Array)**      | ~48 B          | ~350 B                                | ~398 B                 | **~573 KB (0,56 MB)**        |

\*_Catatan Overhead:_ Estimasi overhead ~350 B mencakup header HTTP POST / MQTT publish beserta handshake TCP standar per pengiriman.

---

### 3. Faktor Kritis Efisiensi Kuota pada Modul 4G (A7670C)

Karena interval pengiriman cukup renggang (30 menit sekali), ada aspek jaringan seluler yang memengaruhi konsumsi kuota sebenarnya:

1. **Strategi Koneksi (_Sleep & Reconnect_ vs _Always-On_):**

- **Rekomendasi (Deep Sleep/Disconnect):** Matikan modem atau putus koneksi data seluler selama jeda 30 menit untuk menghemat daya. Tiap kali modul aktif dan melakukan _handshake_ TCP/SSL baru, ada pertukaran data awal sekitar **2 – 5 KB**.
- Jika setiap siklus memerlukan koneksi ulang (misal 3 KB total per sesi):

$$\text{Konsumsi Riil} = 1.440 \times 3 \text{ KB} \approx \mathbf{4,32 \text{ MB / bulan}}$$

2. **Pembulatan Kuota oleh Operator (_Billing Block_):**

- Sebagian operator seluler menerapkan pembulatan sesi data per 1 KB, 10 KB, atau per pemutusan koneksi PDP Context. Dengan estimasi konsumsi riil di kisaran **~5 MB per bulan**, paket kartu M2M paling kecil (**10 MB atau 25 MB/bulan**) sudah sangat aman tanpa risiko _over-quota_.

---

### 4. Contoh Implementasi Ringkas pada ESP32 (ArduinoJson)

```cpp
#include <ArduinoJson.h>

// Menghasilkan format JSON Level 1 (Short Keys)
String createOptimizedPayload(long epochTime, float ambTemp, float objTemp, float volt, float curr, float pwr, int status) {
  StaticJsonDocument<128> doc;

  doc["id"]  = "D01";
  doc["ts"]  = epochTime;
  doc["amb"] = serialized(String(ambTemp, 1)); // 1 angka desimal
  doc["obj"] = serialized(String(objTemp, 1));
  doc["v"]   = serialized(String(volt, 1));
  doc["i"]   = serialized(String(curr, 2));
  doc["p"]   = round(pwr);                     // pembulatan integer
  doc["st"]  = status;

  String output;
  serializeJson(doc, output);
  return output; // Ukuran string ~80-90 byte
}

```
