#include <Arduino.h>
#include <Wire.h>
#include <ModbusMaster.h>
#include <Adafruit_MLX90614.h>

// ====================================================================
//                   KONFIGURASI PIN HARDWARE (PCB GAPIN)
// ====================================================================
#define PIN_RS485_RX    16  // ESP32 RX2 -> MAX485 RO
#define PIN_RS485_TX    17  // ESP32 TX2 -> MAX485 DI
#define PIN_MAX485_DE_RE 4  // ESP32 GPIO 4 -> MAX485 DE & RE
#define PIN_I2C_SDA     21  // ESP32 SDA -> Sensor IR SDA
#define PIN_I2C_SCL     22  // ESP32 SCL -> Sensor IR SCL
#define PIN_LED          2  // LED Indikator Onboard

// ====================================================================
//                   REGISTER MODBUS KWH METER FORT FCN3000
// ====================================================================
// Tegangan 3-Fasa: Berurutan di 0x0042 (R), 0x0044 (S), 0x0046 (T)
#define REG_VOLTAGE_BLOCK_START 0x0042  // 6 Register (VR, VS, VT)

// Arus 3-Fasa: Berurutan di 0x0056 (R), 0x0058 (S), 0x005A (T)
#define REG_CURRENT_BLOCK_START 0x0056  // 6 Register (IR, IS, IT)

#define REG_POWER_TOTAL         0x006C  // 2 Register: Total Active Power (Watt)
#define REG_FREQ                0x0078  // 2 Register: Frekuensi Listrik (Hz)

// ====================================================================
//                         OBJEK & VARIABEL GLOBAL
// ====================================================================
ModbusMaster kwhMeter;

// 3 Objek Sensor Suhu Infrared untuk 3 Fasa
Adafruit_MLX90614 mlx_R = Adafruit_MLX90614(); // Fasa R (0x5A)
Adafruit_MLX90614 mlx_S = Adafruit_MLX90614(); // Fasa S (0x5B)
Adafruit_MLX90614 mlx_T = Adafruit_MLX90614(); // Fasa T (0x5C)

bool sensorR_Ready = false;
bool sensorS_Ready = false;
bool sensorT_Ready = false;

// ====================================================================
//       [POIN 3] KENDALI ALIRAN MAX485 DENGAN HARDWARE FLUSH
// ====================================================================
void preTransmission() {
  digitalWrite(PIN_MAX485_DE_RE, HIGH); // Beralih ke Mode Transmit (Kirim)
}

void postTransmission() {
  Serial2.flush();                      // Tunggu hingga bit CRC terakhir selesai keluar dari UART FIFO
  digitalWrite(PIN_MAX485_DE_RE, LOW);  // Baru beralih ke Mode Receive (Terima)
}

// Helper: Ekstraksi Float 32-Bit Scaled Integer (/ 10000.0) dari 2 Register Response Buffer
float parseScaledFloat(uint16_t highWord, uint16_t lowWord) {
  uint32_t rawData = ((uint32_t)highWord << 16) | lowWord;
  return (float)rawData / 10000.0f;
}

// Fungsi Memindai Bus I2C untuk Sensor Suhu
void scanI2CDevices() {
  sensorR_Ready = false;
  sensorS_Ready = false;
  sensorT_Ready = false;

  Serial.println("[I2C SCAN] Memindai Sensor Suhu...");
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      if (addr == 0x5A) { sensorR_Ready = true; Serial.println("  -> Sensor IR Fasa R (0x5A): ACK Ditemukan"); }
      else if (addr == 0x5B) { sensorS_Ready = true; Serial.println("  -> Sensor IR Fasa S (0x5B): ACK Ditemukan"); }
      else if (addr == 0x5C) { sensorT_Ready = true; Serial.println("  -> Sensor IR Fasa T (0x5C): ACK Ditemukan"); }
      else if (addr == 0x68) { Serial.println("  -> Modul RTC DS3231 (0x68): TERHUBUNG ✅"); }
    }
  }
}

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_MAX485_DE_RE, OUTPUT);
  digitalWrite(PIN_MAX485_DE_RE, LOW); // Siaga di mode terima

  Serial.begin(115200);
  delay(1500);

  Serial.println("\n\n=================================================================");
  Serial.println("         🔥 GAPIN FIRMWARE — MODBUS RS485 & 3X SENSOR IR 🔥       ");
  Serial.println("=================================================================");

  // 1. Inisialisasi Bus I2C
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setTimeOut(100);
  scanI2CDevices();

  // ==================================================================
  //        [POIN 2] VALIDASI RETURN VALUE INISIALISASI MLX90614
  // ==================================================================
  if (sensorR_Ready) {
    sensorR_Ready = mlx_R.begin(0x5A, &Wire);
    Serial.printf("  -> Driver Sensor Fasa R (0x5A): %s\n", sensorR_Ready ? "READY ✅" : "INIT FAILED ❌");
  }
  if (sensorS_Ready) {
    sensorS_Ready = mlx_S.begin(0x5B, &Wire);
    Serial.printf("  -> Driver Sensor Fasa S (0x5B): %s\n", sensorS_Ready ? "READY ✅" : "INIT FAILED ❌");
  }
  if (sensorT_Ready) {
    sensorT_Ready = mlx_T.begin(0x5C, &Wire);
    Serial.printf("  -> Driver Sensor Fasa T (0x5C): %s\n", sensorT_Ready ? "READY ✅" : "INIT FAILED ❌");
  }

  // 2. Inisialisasi Modbus RS485 (Serial2: 9600 bps, 8-N-1)
  Serial2.begin(9600, SERIAL_8N1, PIN_RS485_RX, PIN_RS485_TX);
  kwhMeter.begin(1, Serial2); // Slave ID KWH Meter: 1
  kwhMeter.preTransmission(preTransmission);
  kwhMeter.postTransmission(postTransmission);

  Serial.println("\n[RS485] Modbus KWH Meter Fort FCN3000 Siap (Baudrate 9600, ID: 1)");
  Serial.println("=================================================================\n");
}

void loop() {
  digitalWrite(PIN_LED, !digitalRead(PIN_LED)); // Heartbeat LED

  // Nilai Parameter Kelistrikan
  float vR = 0.0f, vS = 0.0f, vT = 0.0f;
  float iR = 0.0f, iS = 0.0f, iT = 0.0f;
  float freq = 0.0f, power = 0.0f;

  bool okVolt = false;
  bool okCurr = false;
  bool okFreq = false;
  bool okPower = false;

  // ==================================================================
  //        [POIN 5] MULTI-REGISTER BLOCK READ (EFISIENSI TINGGI)
  // ==================================================================

  // 1. BACA BLOK TEGANGAN 3-FASA SEKALIGUS (6 Register = VR, VS, VT dalam 1 Query)
  uint8_t resVolt = kwhMeter.readHoldingRegisters(REG_VOLTAGE_BLOCK_START, 6);
  if (resVolt == kwhMeter.ku8MBSuccess) {
    vR = parseScaledFloat(kwhMeter.getResponseBuffer(0), kwhMeter.getResponseBuffer(1));
    vS = parseScaledFloat(kwhMeter.getResponseBuffer(2), kwhMeter.getResponseBuffer(3));
    vT = parseScaledFloat(kwhMeter.getResponseBuffer(4), kwhMeter.getResponseBuffer(5));
    okVolt = true;
  }
  delay(30); // Jeda singkat turnaround time

  // 2. BACA BLOK ARUS 3-FASA SEKALIGUS (6 Register = IR, IS, IT dalam 1 Query)
  uint8_t resCurr = kwhMeter.readHoldingRegisters(REG_CURRENT_BLOCK_START, 6);
  if (resCurr == kwhMeter.ku8MBSuccess) {
    iR = parseScaledFloat(kwhMeter.getResponseBuffer(0), kwhMeter.getResponseBuffer(1));
    iS = parseScaledFloat(kwhMeter.getResponseBuffer(2), kwhMeter.getResponseBuffer(3));
    iT = parseScaledFloat(kwhMeter.getResponseBuffer(4), kwhMeter.getResponseBuffer(5));
    okCurr = true;
  }
  delay(30);

  // 3. BACA TOTAL DAYA AKTIF (2 Register)
  uint8_t resPower = kwhMeter.readHoldingRegisters(REG_POWER_TOTAL, 2);
  if (resPower == kwhMeter.ku8MBSuccess) {
    power = parseScaledFloat(kwhMeter.getResponseBuffer(0), kwhMeter.getResponseBuffer(1));
    okPower = true;
  }
  delay(30);

  // 4. BACA FREKUENSI LISTRIK (2 Register)
  uint8_t resFreq = kwhMeter.readHoldingRegisters(REG_FREQ, 2);
  if (resFreq == kwhMeter.ku8MBSuccess) {
    freq = parseScaledFloat(kwhMeter.getResponseBuffer(0), kwhMeter.getResponseBuffer(1));
    okFreq = true;
  }

  // 5. BACA SUHU DARI 3x SENSOR INFRARED (I2C)
  float tempR = sensorR_Ready ? mlx_R.readObjectTempC() : -99.0f;
  float tempS = sensorS_Ready ? mlx_S.readObjectTempC() : -99.0f;
  float tempT = sensorT_Ready ? mlx_T.readObjectTempC() : -99.0f;

  // ==================================================================
  //                 TAMPILKAN DASHBOARD KE SERIAL MONITOR
  // ==================================================================
  Serial.println("------------------------- [ MONITORING GAPIN ] -------------------------");
  
  // Baris Fasa R
  Serial.printf("🔴 FASA R  | Tegangan: %6.2f V | Arus: %5.2f A | Suhu Busbar: %5.2f °C\n",
                okVolt ? vR : 0.0f, okCurr ? iR : 0.0f, tempR);

  // Baris Fasa S
  Serial.printf("🟡 FASA S  | Tegangan: %6.2f V | Arus: %5.2f A | Suhu Busbar: %5.2f °C\n",
                okVolt ? vS : 0.0f, okCurr ? iS : 0.0f, tempS);

  // Baris Fasa T
  Serial.printf("🔵 FASA T  | Tegangan: %6.2f V | Arus: %5.2f A | Suhu Busbar: %5.2f °C\n",
                okVolt ? vT : 0.0f, okCurr ? iT : 0.0f, tempT);

  // Parameter Sistem
  Serial.printf("⚡ SISTEM  | Frekuensi: %5.2f Hz | Total Daya: %6.2f W\n",
                okFreq ? freq : 0.0f, okPower ? power : 0.0f);

  Serial.println("------------------------------------------------------------------------\n");

  delay(2000); // Siklus pembacaan berikutnya setiap 2 detik
}
