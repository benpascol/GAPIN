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
#define REG_VOLT_R      0x0042  // Tegangan Fasa R (Volt)
#define REG_VOLT_S      0x0044  // Tegangan Fasa S (Volt)
#define REG_VOLT_T      0x0046  // Tegangan Fasa T (Volt)

#define REG_CURR_R      0x0056  // Arus Fasa R (Ampere)
#define REG_CURR_S      0x0058  // Arus Fasa S (Ampere)
#define REG_CURR_T      0x005A  // Arus Fasa T (Ampere)

#define REG_POWER_TOTAL 0x006C  // Total Daya Aktif (Watt / kW)
#define REG_FREQ        0x0078  // Frekuensi Listrik (Hz)

// ====================================================================
//                         OBJEK & VARIABEL GLOBAL
// ====================================================================
ModbusMaster kwhMeter;

Adafruit_MLX90614 mlx_R = Adafruit_MLX90614(); // Fasa R (0x5A)
Adafruit_MLX90614 mlx_S = Adafruit_MLX90614(); // Fasa S (0x5B)
Adafruit_MLX90614 mlx_T = Adafruit_MLX90614(); // Fasa T (0x5C)

bool sensorR_Ready = false;
bool sensorS_Ready = false;
bool sensorT_Ready = false;

// Callback Kendali Aliran Arah Modul MAX485
void preTransmission() {
  digitalWrite(PIN_MAX485_DE_RE, HIGH); // Mode Transmit (Kirim)
}

void postTransmission() {
  digitalWrite(PIN_MAX485_DE_RE, LOW);  // Mode Receive (Terima)
}

// Fungsi Pembantu Membaca Nilai Float (32-Bit) dari Register Modbus
float readModbusFloat(uint16_t regAddress, bool &isSuccess) {
  uint8_t result = kwhMeter.readHoldingRegisters(regAddress, 2);
  if (result == kwhMeter.ku8MBSuccess) {
    uint32_t rawData = ((uint32_t)kwhMeter.getResponseBuffer(0) << 16) | kwhMeter.getResponseBuffer(1);
    isSuccess = true;
    return (float)rawData / 10000.0f;
  }
  isSuccess = false;
  return 0.0f;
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
      if (addr == 0x5A) { sensorR_Ready = true; Serial.println("  -> Sensor IR Fasa R (0x5A): TERHUBUNG ✅"); }
      else if (addr == 0x5B) { sensorS_Ready = true; Serial.println("  -> Sensor IR Fasa S (0x5B): TERHUBUNG ✅"); }
      else if (addr == 0x5C) { sensorT_Ready = true; Serial.println("  -> Sensor IR Fasa T (0x5C): TERHUBUNG ✅"); }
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

  if (sensorR_Ready) mlx_R.begin(0x5A, &Wire);
  if (sensorS_Ready) mlx_S.begin(0x5B, &Wire);
  if (sensorT_Ready) mlx_T.begin(0x5C, &Wire);

  // 2. Inisialisasi Modbus RS485 (Serial2: 9600 bps, 8-N-1)
  Serial2.begin(9600, SERIAL_8N1, PIN_RS485_RX, PIN_RS485_TX);
  kwhMeter.begin(1, Serial2); // Slave ID KWH Meter: 1
  kwhMeter.preTransmission(preTransmission);
  kwhMeter.postTransmission(postTransmission);

  Serial.println("[RS485] Modbus KWH Meter Fort FCN3000 Siap (Baudrate 9600, ID: 1)");
  Serial.println("=================================================================\n");
}

void loop() {
  digitalWrite(PIN_LED, !digitalRead(PIN_LED)); // Blink Heartbeat

  bool okVR, okVS, okVT;
  bool okIR, okIS, okIT;
  bool okFreq, okPower;

  // 1. BACA TEGANGAN 3-FASA
  float vR = readModbusFloat(REG_VOLT_R, okVR); delay(50);
  float vS = readModbusFloat(REG_VOLT_S, okVS); delay(50);
  float vT = readModbusFloat(REG_VOLT_T, okVT); delay(50);

  // 2. BACA ARUS 3-FASA
  float iR = readModbusFloat(REG_CURR_R, okIR); delay(50);
  float iS = readModbusFloat(REG_CURR_S, okIS); delay(50);
  float iT = readModbusFloat(REG_CURR_T, okIT); delay(50);

  // 3. BACA FREKUENSI & DAYA TOTAL
  float freq = readModbusFloat(REG_FREQ, okFreq); delay(50);
  float power = readModbusFloat(REG_POWER_TOTAL, okPower); delay(50);

  // 4. BACA SUHU DARI 3x SENSOR INFRARED
  float tempR = sensorR_Ready ? mlx_R.readObjectTempC() : -99.0f;
  float tempS = sensorS_Ready ? mlx_S.readObjectTempC() : -99.0f;
  float tempT = sensorT_Ready ? mlx_T.readObjectTempC() : -99.0f;

  // =================================================================
  //                 TAMPILKAN DASHBOARD KE SERIAL MONITOR
  // =================================================================
  Serial.println("------------------------- [ MONITORING GAPIN ] -------------------------");
  
  // Baris Fasa R
  Serial.printf("🔴 FASA R  | Tegangan: %6.2f V | Arus: %5.2f A | Suhu Busbar: %5.2f °C\n",
                okVR ? vR : 0.0f, okIR ? iR : 0.0f, tempR);

  // Baris Fasa S
  Serial.printf("🟡 FASA S  | Tegangan: %6.2f V | Arus: %5.2f A | Suhu Busbar: %5.2f °C\n",
                okVS ? vS : 0.0f, okIS ? iS : 0.0f, tempS);

  // Baris Fasa T
  Serial.printf("🔵 FASA T  | Tegangan: %6.2f V | Arus: %5.2f A | Suhu Busbar: %5.2f °C\n",
                okVT ? vT : 0.0f, okIT ? iT : 0.0f, tempT);

  // Parameter Sistem
  Serial.printf("⚡ SISTEM  | Frekuensi: %5.2f Hz | Total Daya: %6.2f W\n",
                okFreq ? freq : 0.0f, okPower ? power : 0.0f);

  Serial.println("------------------------------------------------------------------------\n");

  delay(2000); // Update setiap 2 detik
}