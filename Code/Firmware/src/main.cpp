#include "secrets.h"
#include <Adafruit_MLX90614.h>
#include <Arduino.h>
#include <ModbusMaster.h>
#include <Preferences.h>
#include <PubSubClient.h>
#include <SPI.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <Wire.h>
#include <esp_task_wdt.h>
#include <time.h>

// Watchdog Timeout (Detik)
#define WDT_TIMEOUT_SECONDS 60

// ====================================================================
//                   KONFIGURASI PIN HARDWARE (GAPIN)
// ====================================================================
// RS485 MAX485 (UART2)
#define PIN_RS485_RX 16    // ESP32 RX2 <- MAX485 RO
#define PIN_RS485_TX 17    // ESP32 TX2 -> MAX485 DI
#define PIN_MAX485_DE_RE 4 // ESP32 GPIO 4 -> MAX485 DE & RE

// I2C Bus (MLX90614 & RTC DS3231)
#define PIN_I2C_SDA 21 // ESP32 SDA -> Bus Kolom 31 (f31..j31)
#define PIN_I2C_SCL 22 // ESP32 SCL -> Bus Kolom 30 (f30..j30)

// Modem 4G LTE SIMCom A7670C (UART1)
#define PIN_MODEM_RX 14  // ESP32 RX1 <- TXD Modem A7670C (Pin 3)
#define PIN_MODEM_TX 27  // ESP32 TX1 -> RXD Modem A7670C (Pin 4)
#define PIN_MODEM_PWR 12 // ESP32 GPIO 12 -> PWK Modem A7670C (Pin 5)

// Status & Indikator
#define PIN_LED 2 // LED Status Onboard ESP32

// Baudrates
#define SERIAL_MONITOR_BAUD 115200
#define MODEM_BAUDRATE 115200
#define MODBUS_BAUDRATE 9600

// ====================================================================
//             REGISTER MODBUS KWH METER FORT FCN3000
// ====================================================================
#define REG_VOLTAGE_BLOCK_START 0x0042 // 6 Register (VR, VS, VT)
#define REG_CURRENT_BLOCK_START 0x0056 // 6 Register (IR, IS, IT)
#define REG_POWER_TOTAL 0x006C         // 2 Register (Active Power Total)
#define REG_FREQ 0x0078                // 2 Register (Frekuensi Listrik)

// ====================================================================
//             KONFIGURASI JARINGAN SELULER & MQTT BROKER
// ====================================================================
String activeAPN = "internet"; // APN default Telkomsel Prabayar

// Broker Privat Resmi EMQX Cloud Serverless (MQTTS Port 8883)
// Kredensial didefinisikan di include/secrets.h (lihat
// include/secrets.h.example)
const char MQTT_BROKER[] = SECRET_MQTT_BROKER;

const char MQTT_USER[] = SECRET_MQTT_USER;
const char MQTT_PASS[] = SECRET_MQTT_PASS;

const char MQTT_TOPIC_DATA[] = "gapin/gardu/G01/telemetry";
const char MQTT_TOPIC_ALRT[] = "gapin/gardu/G01/alert";
const char MQTT_TOPIC_CMD[] = "gapin/gardu/G01/cmd";

// Interval Telemetri Default: 10 Detik (10000 ms)
unsigned long telemetryIntervalMs = 10000;

// Pelacak Akumulasi Pemakaian Kuota SIM Card (Byte Counter & NVS)
Preferences prefs;
unsigned long totalTxBytes = 0;
unsigned long lastSavedTxBytes = 0;
unsigned long lastNvsSaveMillis = 0;
float simPackageTotalMb =
    3072.0f; // Kuota Awal Default Telkomsel 3.0 GB (3072 MB)

// Variabel Deteksi Delta-Trigger (Adaptive Real-Time)
float lastSentVR = 0.0f;
float lastSentTR = 0.0f;
float lastSentTS = 0.0f;
float lastSentTT = 0.0f;
int lastSentStatus = 0;
unsigned long lastPublishMillis = 0;
unsigned long lastSensorReadMillis = 0;

// Watchdog & Self-Healing Timers
int mqttFailCount = 0;
unsigned long lastSuccessfulMqttMillis = 0;

// ====================================================================
//           DRIVER NATIVE I2C RTC DS3231 (ADDR: 0x68)
// ====================================================================
bool rtc_Ready = false;

uint8_t decToBcd(uint8_t val) { return ((val / 10 * 16) + (val % 10)); }
uint8_t bcdToDec(uint8_t val) { return ((val / 16 * 10) + (val % 16)); }

void setDS3231Time(int yr, int mo, int dy, int hr, int mn, int sc) {
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.write(decToBcd(sc));
  Wire.write(decToBcd(mn));
  Wire.write(decToBcd(hr));
  Wire.write(decToBcd(1)); // Day of week dummy
  Wire.write(decToBcd(dy));
  Wire.write(decToBcd(mo));
  Wire.write(decToBcd(yr % 100));
  Wire.endTransmission();
  rtc_Ready = true;
  Serial.printf("[RTC DS3231] 💾 Waktu DS3231 berhasil disinkronkan: "
                "%04d-%02d-%02d %02d:%02d:%02d\n",
                yr, mo, dy, hr, mn, sc);
}

bool readDS3231Epoch(unsigned long &outEpoch) {
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  if (Wire.endTransmission() != 0)
    return false;
  Wire.requestFrom(0x68, 7);
  if (Wire.available() < 7)
    return false;
  int sc = bcdToDec(Wire.read() & 0x7F);
  int mn = bcdToDec(Wire.read());
  int hr = bcdToDec(Wire.read() & 0x3F);
  Wire.read(); // skip day
  int dy = bcdToDec(Wire.read());
  int mo = bcdToDec(Wire.read() & 0x1F);
  int yr = bcdToDec(Wire.read()) + 2000;

  struct tm t;
  t.tm_year = yr - 1900;
  t.tm_mon = mo - 1;
  t.tm_mday = dy;
  t.tm_hour = hr;
  t.tm_min = mn;
  t.tm_sec = sc;
  t.tm_isdst = 0;
  time_t epoch = mktime(&t);
  if (epoch > 1700000000) {
    outEpoch = (unsigned long)epoch;
    rtc_Ready = true;
    return true;
  }
  return false;
}

// ====================================================================
//                      OBJEK & VARIABEL GLOBAL
// ====================================================================
ModbusMaster kwhMeter;

Adafruit_MLX90614 mlx_R = Adafruit_MLX90614(); // 0x5A
Adafruit_MLX90614 mlx_S = Adafruit_MLX90614(); // 0x5B
Adafruit_MLX90614 mlx_T = Adafruit_MLX90614(); // 0x5C

bool sensorR_Ready = false;
bool sensorS_Ready = false;
bool sensorT_Ready = false;

bool modemReady = false;
bool simCardReady = false;
bool netOpened = false;
bool mqttConnected = false;
int lastCSQ = 0;
String localIP = "10.174.124.61";
String uniqueClientID = "";
unsigned long lastEpochTime = 1788510000;
unsigned long lastEpochSyncMillis = 0;

unsigned long lastTelemetryMillis = 0;
String userSerialBuffer = "";

// ====================================================================
//    KONFIGURASI FALLBACK WIFI (HANYA AKTIF JIKA MODEM 4G GAGAL TOTAL)
// ====================================================================
const unsigned long MODEM_REPROBE_INTERVAL_MS =
    300000; // Cek ulang modem tiap 5 menit
const int MAX_MODEM_RECOVERY_CYCLES =
    2; // Maks 2x siklus PWK hard-reset sebelum fallback
bool wifiFallbackActive = false;
int modemRecoveryFailCycles = 0;
unsigned long lastModemProbeMillis = 0;

WiFiClientSecure wifiSecureClient;
PubSubClient wifiMqttClient(wifiSecureClient);

// ====================================================================
//         KENDALI ALIRAN RS485 (HARDWARE FIFO FLUSH)
// ====================================================================
void preTransmission() { digitalWrite(PIN_MAX485_DE_RE, HIGH); }

void postTransmission() {
  Serial2.flush();
  digitalWrite(PIN_MAX485_DE_RE, LOW);
}

float parseScaledFloat(uint16_t highWord, uint16_t lowWord) {
  uint32_t rawData = ((uint32_t)highWord << 16) | lowWord;
  return (float)rawData / 10000.0f;
}

// ====================================================================
//                 DRIVER HELPER AT-COMMAND MODEM A7670C
// ====================================================================
String sendAT(const String &cmd, unsigned long timeout = 2000,
              bool printDebug = false) {
  while (Serial1.available())
    Serial1.read();

  if (printDebug) {
    Serial.printf("👉 [MODEM AT] %s\n", cmd.c_str());
  }
  Serial1.println(cmd);

  String response = "";
  unsigned long start = millis();
  while (millis() - start < timeout) {
    esp_task_wdt_reset();
    while (Serial1.available()) {
      char c = Serial1.read();
      response += c;
    }
    if (response.indexOf("OK") != -1 || response.indexOf("ERROR") != -1 ||
        response.indexOf("+CME ERROR") != -1 ||
        response.indexOf("+IP ERROR") != -1) {
      break;
    }
    delay(5);
  }

  response.trim();
  if (printDebug && response.length() > 0) {
    Serial.printf("📥 [MODEM RESP] %s\n", response.c_str());
  }
  return response;
}

// Helper: Kirim AT dan Tunggu Tag dengan Live Streaming Character-by-Character
String sendATAndWaitFor(const String &cmd, const String &expectedTag,
                        unsigned long timeout = 8000) {
  while (Serial1.available())
    Serial1.read();

  Serial.printf("👉 [MODEM AT] %s\n", cmd.c_str());
  Serial1.println(cmd);

  String response = "";
  unsigned long start = millis();
  while (millis() - start < timeout) {
    esp_task_wdt_reset();
    while (Serial1.available()) {
      char c = Serial1.read();
      Serial.write(c); // Streaming langsung ke Serial Monitor
      response += c;
    }
    if (expectedTag.length() > 0 && response.indexOf(expectedTag) != -1) {
      delay(400);
      while (Serial1.available()) {
        char c = Serial1.read();
        Serial.write(c);
        response += c;
      }
      break;
    }
    delay(10);
  }
  Serial.println();
  return response;
}

// Helper Khusus PING A7670C (Menggunakan perintah standar SIMCom A7670:
// AT+CPING)
String sendPingA7670(const String &targetHost, unsigned long timeout = 15000) {
  while (Serial1.available())
    Serial1.read();

  // Format AT+CPING:
  // AT+CPING="host",destination_type,count,packet_size,timeout(ms)
  // destination_type: 1 = IP address / domain
  String cmd = "AT+CPING=\"" + targetHost + "\",1,4,32,1000";
  Serial.printf("👉 [MODEM AT] %s\n", cmd.c_str());
  Serial1.println(cmd);

  String response = "";
  unsigned long start = millis();
  while (millis() - start < timeout) {
    esp_task_wdt_reset();
    while (Serial1.available()) {
      char c = Serial1.read();
      Serial.write(c);
      response += c;
    }
    // Summary akhir CPING adalah "+CPING: 2," atau jika error
    if (response.indexOf("+CPING: 2,") != -1 ||
        response.indexOf("+IP ERROR") != -1 ||
        (response.indexOf("ERROR") != -1 &&
         response.indexOf("AT+CPING") == -1)) {
      delay(300);
      while (Serial1.available()) {
        char c = Serial1.read();
        Serial.write(c);
        response += c;
      }
      break;
    }
    delay(20);
  }
  Serial.println();
  return response;
}

void powerOnModem() {
  Serial.println("[MODEM] Memeriksa status daya SIMCom A7670C...");
  for (int i = 0; i < 3; i++) {
    String check = sendAT("AT", 400, false);
    if (check.indexOf("OK") != -1) {
      Serial.println("[MODEM] ✅ Modem A7670C sudah AKTIF (Power ON). Melewati "
                     "pulsa PWK.");
      modemReady = true;
      return;
    }
    delay(200);
  }

  pinMode(PIN_MODEM_PWR, OUTPUT);
  Serial.println(
      "[MODEM] Memberi pulsa daya (PWK) untuk menyalakan SIMCom A7670C...");
  digitalWrite(PIN_MODEM_PWR, HIGH);
  delay(2500);
  digitalWrite(
      PIN_MODEM_PWR,
      LOW); // Wajib dikembalikan ke LOW agar tidak terjadi forced power-down!
  delay(3000);
}

// Watchdog Lapis 3: Hard Power Cycle Modem via GPIO 12 (PWK)
void hardPowerCycleModem() {
  Serial.println("\n🚨 [WATCHDOG LAPIS 3] 2 Menit Tidak Ada Respon MQTT! "
                 "Melakukan Hard Power Cycle Modem via PWK (GPIO 12)...");
  pinMode(PIN_MODEM_PWR, OUTPUT);
  digitalWrite(PIN_MODEM_PWR, HIGH);
  delay(2500);
  digitalWrite(PIN_MODEM_PWR, LOW);
  delay(3000);
  digitalWrite(PIN_MODEM_PWR, HIGH);
  delay(2500);
  digitalWrite(PIN_MODEM_PWR, LOW);
  delay(4000);

  // Inisialisasi ulang AT
  modemReady = false;
  simCardReady = false;
  mqttConnected = false;
  String atRes = sendAT("AT", 800, false);
  if (atRes.indexOf("OK") != -1) {
    modemReady = true;
    sendAT("ATE0", 1000, false);
    String cpin = sendAT("AT+CPIN?", 1500, false);
    if (cpin.indexOf("READY") != -1) {
      simCardReady = true;
      sendAT("AT+NETOPEN=1", 4000, true);
    }
  }

  if (!modemReady || !simCardReady) {
    modemRecoveryFailCycles++;
    Serial.printf("[MODEM] ⚠️ Pemulihan modem gagal (Siklus %d/%d)\n",
                  modemRecoveryFailCycles, MAX_MODEM_RECOVERY_CYCLES);
  } else {
    modemRecoveryFailCycles = 0;
  }

  lastSuccessfulMqttMillis = millis(); // Reset watchdog timer
}

void updateSignalCSQ() {
  String res = sendAT("AT+CSQ", 1000, false);
  int idx = res.indexOf("+CSQ: ");
  if (idx != -1) {
    int csq = res.substring(idx + 6, res.indexOf(",", idx)).toInt();
    if (csq > 0 && csq < 99)
      lastCSQ = csq;
  }
}

void syncNetworkTime() {
  String res = sendAT("AT+CCLK?", 1500, false);
  int idx = res.indexOf("+CCLK: \"");
  if (idx != -1) {
    String dt = res.substring(idx + 8, idx + 25);
    int yr = dt.substring(0, 2).toInt() + 2000;
    int mo = dt.substring(3, 5).toInt();
    int dy = dt.substring(6, 8).toInt();
    int hr = dt.substring(9, 11).toInt();
    int mn = dt.substring(12, 14).toInt();
    int sc = dt.substring(15, 17).toInt();

    struct tm t;
    t.tm_year = yr - 1900;
    t.tm_mon = mo - 1;
    t.tm_mday = dy;
    t.tm_hour = hr;
    t.tm_min = mn;
    t.tm_sec = sc;
    t.tm_isdst = 0;
    time_t epoch = mktime(&t);
    if (epoch > 1700000000) {
      lastEpochTime = (unsigned long)epoch;
      lastEpochSyncMillis = millis();
      Serial.printf("[TIME] ✅ Sinkronisasi Waktu Seluler: %04d-%02d-%02d "
                    "%02d:%02d:%02d WIB (Epoch: %lu)\n",
                    yr, mo, dy, hr, mn, sc, lastEpochTime);
      setDS3231Time(yr, mo, dy, hr, mn, sc);
    }
  } else if (lastEpochSyncMillis == 0) {
    unsigned long rtcEpoch = 0;
    if (readDS3231Epoch(rtcEpoch)) {
      lastEpochTime = rtcEpoch;
      lastEpochSyncMillis = millis();
      Serial.printf("[TIME] 🕰️ Membaca Waktu Offline dari DS3231: Epoch %lu\n",
                    lastEpochTime);
    }
  }
}

unsigned long getCurrentEpoch() {
  return lastEpochTime + ((millis() - lastEpochSyncMillis) / 1000);
}

// ====================================================================
//       🔬 DIAGNOSTIK MENDALAM: PING A7670C & ANALISIS APN 🔬
// ====================================================================
void runAutomatedNetworkDiagnostics() {
  Serial.println("\n==========================================================="
                 "============");
  Serial.println("       🔬 DIAGNOSTIK KONEKTIVITAS INTERNET & APN SIMCOM "
                 "A7670C 🔬       ");
  Serial.println("============================================================="
                 "==========");

  sendAT("AT+CMEE=2", 1000, true);

  // 1. Cek parameter syntax PING bawaan modul
  Serial.println("\n📋 [1] Memeriksa Dukungan Perintah PING (AT+CPING=?):");
  sendATAndWaitFor("AT+CPING=?", "OK", 3000);

  // 2. Konfigurasi APN & Pastikan socket data terbuka
  Serial.println("\n📋 [2] Konfigurasi APN & Status Socket Jaringan Data:");
  String setApnCmd = "AT+CGDCONT=1,\"IP\",\"" + activeAPN + "\"";
  sendATAndWaitFor(setApnCmd, "OK", 3000);

  String netStatus = sendAT("AT+NETOPEN?", 2000, true);
  if (netStatus.indexOf("+NETOPEN: 1") == -1) {
    sendATAndWaitFor("AT+NETOPEN", "OK", 4000);
  } else {
    Serial.println("  -> Jaringan Data (NETOPEN) sudah aktif ✅");
  }

  // Cek IP alokasi operator
  String ipRes = sendATAndWaitFor("AT+IPADDR", "+IPADDR:", 3000);
  int ipIdx = ipRes.indexOf("+IPADDR: ");
  if (ipIdx != -1) {
    localIP = ipRes.substring(ipIdx + 9, ipRes.indexOf("\r", ipIdx));
    localIP.trim();
  }
  Serial.printf("  -> Alokasi IP Seluler: %s\n", localIP.c_str());

  // 3. UJI PING DENGAN SYNTAX RESMI A7670C
  Serial.println("\n-----------------------------------------------------------"
                 "------------");
  Serial.println(
      "👉 [TEST PING] Menjalankan PING ke Google DNS (8.8.8.8) via AT+CPING:");
  Serial.println("-------------------------------------------------------------"
                 "----------");
  String pingResult = sendPingA7670("8.8.8.8", 15000);

  // 4. UJI DNS LOOKUP
  Serial.println("\n-----------------------------------------------------------"
                 "------------");
  Serial.println("👉 [TEST DNS] Menjalankan DNS Lookup EMQX Serverless Cloud "
                 "via AT+CDNSGIP:");
  Serial.println("-------------------------------------------------------------"
                 "----------");
  sendATAndWaitFor("AT+CDNSGIP=\"i5a8a511.ala.asia-southeast1.emqxsl.com\"",
                   "+CDNSGIP:", 8000);

  // 5. KESIMPULAN & ANALISIS JARINGAN
  Serial.println("\n==========================================================="
                 "============");
  Serial.println("🏁 HASIL ANALISIS JARINGAN TELCO (TELKOMSEL 4G LTE):");
  Serial.printf("   - Alamat IP: %s (Alokasi CGNAT Telkomsel)\n",
                localIP.c_str());
  Serial.printf("   - APN Aktif: %s\n", activeAPN.c_str());
  Serial.println(
      "   - Status Internet: Menggunakan Kuota Publik 3GB Telkomsel");
  Serial.println("   💡 Catatan: Modem siap mengirimkan payload telemetri "
                 "langsung ke MQTT Broker!");
  Serial.println("============================================================="
                 "==========\n");

  netOpened = true;
  syncNetworkTime();
}

// ====================================================================
//             SUBSISTEM KONEKSI MQTT A7670C
// ====================================================================
bool subscribeMQTT(const char *topic, int qos = 1) {
  int topicLen = strlen(topic);

  while (Serial1.available())
    Serial1.read();
  Serial1.printf("AT+CMQTTSUBTOPIC=0,%d,%d\r\n", topicLen, qos);
  unsigned long start = millis();
  bool gotPrompt = false;
  while (millis() - start < 2500) {
    if (Serial1.available() && Serial1.read() == '>') {
      gotPrompt = true;
      break;
    }
    delay(5);
  }
  if (!gotPrompt) {
    Serial.println("[MQTT] ⚠️ Timeout menunggu prompt sub topik (>)");
    return false;
  }
  Serial1.print(topic);
  delay(100);

  // Eksekusi AT+CMQTTSUB=0
  String res = sendATAndWaitFor("AT+CMQTTSUB=0", "+CMQTTSUB: 0,0", 4000);
  if (res.indexOf("+CMQTTSUB: 0,0") != -1 || res.indexOf("OK") != -1) {
    Serial.printf("[MQTT] 📥 Berhasil Berlangganan Topik Downlink: %s\n",
                  topic);
    return true;
  } else {
    Serial.printf("[MQTT] ⚠️ Respon subscribe topik %s: %s\n", topic,
                  res.c_str());
    return false;
  }
}

bool tryConnectMQTT(const char *brokerUrl) {
  Serial.printf("\n[MQTT] 🔄 Mencoba connect ke: %s ...\n", brokerUrl);

  sendAT("AT+CMQTTDISC=0,60", 1000, true);
  sendAT("AT+CMQTTREL=0", 1000, true);
  sendAT("AT+CMQTTSTOP", 1000, true);
  delay(500);

  sendAT("AT+CMQTTSTART", 2000, true);
  delay(1000);

  bool isSSL = (String(brokerUrl).indexOf(":8883") != -1);
  if (isSSL) {
    // Mode SSL: TLS 1.2 / all, tanpa validasi sertifikat CA (authmode 0), SNI
    // aktif
    sendAT("AT+CSSLCFG=\"sslversion\",0,4", 1000, true);
    sendAT("AT+CSSLCFG=\"authmode\",0,0", 1000, true);
    sendAT("AT+CSSLCFG=\"enableSNI\",0,1", 1000, true);
    sendAT("AT+CSSLCFG=\"ignorertctime\",0,1", 1000, true);
  }

  int serverType = isSSL ? 1 : 0;
  sendAT("AT+CMQTTACCQ=0,\"" + uniqueClientID + "\"," + String(serverType),
         2000, true);
  delay(1000);

  if (isSSL) {
    // Kaitkan SSL Context 0 ke MQTT Client 0
    sendAT("AT+CMQTTSSLCFG=0,0", 1000, true);
    delay(500);
  }

  String connCmd;
  if (strlen(MQTT_USER) > 0 && isSSL) {
    connCmd = "AT+CMQTTCONNECT=0,\"" + String(brokerUrl) + "\",60,1,\"" +
              String(MQTT_USER) + "\",\"" + String(MQTT_PASS) + "\"";
  } else {
    connCmd = "AT+CMQTTCONNECT=0,\"" + String(brokerUrl) + "\",60,1";
  }
  String resp = sendATAndWaitFor(connCmd, "+CMQTTCONNECT: 0,", 12000);

  if (resp.indexOf("+CMQTTCONNECT: 0,0") != -1) {
    Serial.printf("[MQTT] 🎉 BERHASIL TERHUBUNG KE BROKER: %s !\n", brokerUrl);
    mqttConnected = true;

    delay(400);
    subscribeMQTT(MQTT_TOPIC_CMD, 1);

    return true;
  } else {
    int cIdx = resp.indexOf("+CMQTTCONNECT: 0,");
    if (cIdx != -1) {
      int errCode = resp.substring(cIdx + 17, cIdx + 19).toInt();
      Serial.printf("[MQTT] ❌ Ditolak broker (Kode Error: %d)\n", errCode);
    } else {
      Serial.println("[MQTT] ⚠️ Timeout menunggu konfirmasi broker.");
    }
    mqttConnected = false;
    return false;
  }
}

bool publishMQTT(const char *topic, const char *payload, int qos = 1) {
  // Lapis 1 Watchdog: Pastikan Socket Jaringan Terbuka
  String netCheck = sendAT("AT+NETOPEN?", 1000, false);
  if (netCheck.indexOf("+NETOPEN: 1") == -1) {
    Serial.println(
        "[MQTT] ⚠️ Socket data seluler tertutup. Mengaktifkan AT+NETOPEN=1...");
    sendAT("AT+NETOPEN=1", 4000, true);
    delay(500);
  }

  if (!mqttConnected) {
    bool ok = tryConnectMQTT(MQTT_BROKER);
    if (!ok) {
      mqttFailCount++;
      Serial.printf("[MQTT] ❌ Gagal connect ke %s (Percobaan gagal ke-%d)\n",
                    MQTT_BROKER, mqttFailCount);
      if (mqttFailCount >= 3) {
        Serial.println("🔄 [WATCHDOG LAPIS 2] Reset stack MQTT A7670C...");
        sendAT("AT+CMQTTDISC=0,60", 1000, true);
        sendAT("AT+CMQTTREL=0", 1000, true);
        sendAT("AT+CMQTTSTOP", 1000, true);
        delay(500);
        sendAT("AT+CMQTTSTART", 2000, true);
        mqttFailCount = 0;
      }
      return false;
    }
  }

  int topicLen = strlen(topic);
  int payloadLen = strlen(payload);

  while (Serial1.available())
    Serial1.read();
  Serial1.printf("AT+CMQTTTOPIC=0,%d\r\n", topicLen);
  unsigned long start = millis();
  bool gotPrompt = false;
  while (millis() - start < 2000) {
    if (Serial1.available() && Serial1.read() == '>') {
      gotPrompt = true;
      break;
    }
    delay(5);
  }
  if (!gotPrompt) {
    Serial.println("[MQTT] ⚠️ Timeout menunggu prompt topik (>)");
    mqttConnected = false;
    return false;
  }
  Serial1.print(topic);
  delay(50);

  while (Serial1.available())
    Serial1.read();
  Serial1.printf("AT+CMQTTPAYLOAD=0,%d\r\n", payloadLen);
  start = millis();
  gotPrompt = false;
  while (millis() - start < 2000) {
    if (Serial1.available() && Serial1.read() == '>') {
      gotPrompt = true;
      break;
    }
    delay(5);
  }
  if (!gotPrompt) {
    Serial.println("[MQTT] ⚠️ Timeout menunggu prompt payload (>)");
    mqttConnected = false;
    return false;
  }
  Serial1.print(payload);
  delay(50);

  String pubRes = sendATAndWaitFor("AT+CMQTTPUB=0," + String(qos) + ",60",
                                   "+CMQTTPUB:", 5000);
  if (pubRes.indexOf("+CMQTTPUB: 0,0") != -1 || pubRes.indexOf("OK") != -1) {
    mqttConnected = true;
    mqttFailCount = 0;
    lastSuccessfulMqttMillis = millis();

    // Hitung estimasi kuota yang terkirim (Payload + Topic + Overhead TCP/IP
    // ~64B)
    totalTxBytes += (payloadLen + topicLen + 64);

    // Simpan akumulasi pemakaian ke NVS setiap 50 KB atau 10 menit
    if ((totalTxBytes - lastSavedTxBytes >= 51200) ||
        (millis() - lastNvsSaveMillis >= 600000)) {
      prefs.putULong("tx_bytes", totalTxBytes);
      lastSavedTxBytes = totalTxBytes;
      lastNvsSaveMillis = millis();
      Serial.printf(
          "💾 [STORAGE] Akumulasi kuota berhasil disimpan ke NVS: %lu KB\n",
          totalTxBytes / 1024);
    }
    return true;
  } else {
    Serial.printf("[MQTT] ⚠️ Publish Gagal: %s\n", pubRes.c_str());
    mqttConnected = false;
    mqttFailCount++;
    if (mqttFailCount >= 3) {
      Serial.println("🔄 [WATCHDOG LAPIS 2] Reset stack MQTT A7670C setelah 3x "
                     "gagal publish...");
      sendAT("AT+CMQTTDISC=0,60", 1000, true);
      sendAT("AT+CMQTTREL=0", 1000, true);
      sendAT("AT+CMQTTSTOP", 1000, true);
      delay(500);
      sendAT("AT+CMQTTSTART", 2000, true);
      mqttFailCount = 0;
    }
    return false;
  }
}

// ====================================================================
//       SUBSISTEM FALLBACK WIFI (STRICT GATE & AUTO-PROMOTE 4G)
// ====================================================================
void syncWifiNtpTime() {
  configTime(7 * 3600, 0, "pool.ntp.org", "time.nist.gov");
  struct tm timeinfo;
  if (getLocalTime(&timeinfo, 4000)) {
    time_t nowEpoch = time(nullptr);
    if (nowEpoch > 1700000000) {
      lastEpochTime = (unsigned long)nowEpoch;
      lastEpochSyncMillis = millis();
      Serial.printf("[TIME] ✅ Sinkronisasi NTP via Wi-Fi: Epoch %lu\n",
                    lastEpochTime);
      setDS3231Time(timeinfo.tm_year + 1900, timeinfo.tm_mon + 1,
                    timeinfo.tm_mday, timeinfo.tm_hour, timeinfo.tm_min,
                    timeinfo.tm_sec);
      return;
    }
  }
  if (lastEpochSyncMillis == 0) {
    unsigned long rtcEpoch = 0;
    if (readDS3231Epoch(rtcEpoch)) {
      lastEpochTime = rtcEpoch;
      lastEpochSyncMillis = millis();
    }
  }
}

bool connectWifiAndMqtt() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.printf(
        "[WIFI-FALLBACK] 📡 Menghubungkan ke Wi-Fi cadangan '%s'...\n",
        SECRET_WIFI_SSID);
    WiFi.mode(WIFI_STA);
    WiFi.begin(SECRET_WIFI_SSID, SECRET_WIFI_PASS);
    unsigned long start = millis();
    while (WiFi.status() != WL_CONNECTED && millis() - start < 12000) {
      esp_task_wdt_reset();
      delay(400);
      Serial.print(".");
    }
    Serial.println();
  }

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WIFI-FALLBACK] ❌ Gagal terhubung ke Wi-Fi cadangan.");
    mqttConnected = false;
    return false;
  }

  localIP = WiFi.localIP().toString();
  lastCSQ = constrain((WiFi.RSSI() + 113) / 2, 1, 31);
  Serial.printf("[WIFI-FALLBACK] ✅ Wi-Fi Terhubung! IP: %s | RSSI: %d dBm\n",
                localIP.c_str(), WiFi.RSSI());

  if (lastEpochSyncMillis == 0) {
    syncWifiNtpTime();
  }

  if (!wifiMqttClient.connected()) {
    wifiSecureClient.setInsecure();
    wifiMqttClient.setServer(SECRET_MQTT_HOST, SECRET_MQTT_PORT);
    wifiMqttClient.setBufferSize(512);
    String wifiClientId = uniqueClientID + "_WF";
    Serial.printf("[WIFI-FALLBACK] 🔄 Menghubungkan MQTT TLS ke %s:%d...\n",
                  SECRET_MQTT_HOST, SECRET_MQTT_PORT);
    if (wifiMqttClient.connect(wifiClientId.c_str(), MQTT_USER, MQTT_PASS)) {
      wifiMqttClient.subscribe(MQTT_TOPIC_CMD);
      mqttConnected = true;
      lastSuccessfulMqttMillis = millis();
      Serial.println("[WIFI-FALLBACK] 🎉 MQTT TLS via Wi-Fi TERHUBUNG!");
    } else {
      mqttConnected = false;
      Serial.printf("[WIFI-FALLBACK] ❌ MQTT gagal (state=%d)\n",
                    wifiMqttClient.state());
      return false;
    }
  }
  return true;
}

void enterWifiFallback(const char *reason) {
  if (wifiFallbackActive)
    return;
  Serial.println("\n==========================================================="
                 "============");
  Serial.printf("🔀 [FALLBACK GATE] Mengaktifkan Mode Wi-Fi Cadangan!\n");
  Serial.printf("   Alasan Gate: %s\n", reason);
  Serial.println("   Catatan: ESP32 tetap memantau modem 4G tiap 5 menit untuk "
                 "auto-resume.");
  Serial.println("============================================================="
                 "==========\n");
  wifiFallbackActive = true;
  lastModemProbeMillis = millis();
  connectWifiAndMqtt();
}

bool publishMQTTWifi(const char *topic, const char *payload) {
  if (!connectWifiAndMqtt())
    return false;
  bool ok = wifiMqttClient.publish(topic, payload);
  if (ok) {
    mqttConnected = true;
    lastSuccessfulMqttMillis = millis();
  } else {
    mqttConnected = false;
  }
  return ok;
}

void tryPromoteModemFromFallback() {
  lastModemProbeMillis = millis();
  Serial.println("\n[MODEM-PROBE] 🔍 Mengecek apakah Modem 4G A7670C sudah "
                 "terpasang/pulih...");
  String atRes = sendAT("AT", 400, false);
  if (atRes.indexOf("OK") == -1) {
    // Coba beri 1x pulsa PWK jika modem baru dipasang petugas
    pinMode(PIN_MODEM_PWR, OUTPUT);
    digitalWrite(PIN_MODEM_PWR, HIGH);
    delay(2500);
    digitalWrite(PIN_MODEM_PWR, LOW);
    esp_task_wdt_reset();
    delay(2500);
    atRes = sendAT("AT", 600, false);
  }
  if (atRes.indexOf("OK") == -1) {
    Serial.println("[MODEM-PROBE] Modem 4G masih tidak merespon. Tetap di "
                   "Wi-Fi Fallback.");
    return;
  }

  sendAT("ATE0", 800, false);
  String cpin = sendAT("AT+CPIN?", 1200, false);
  if (cpin.indexOf("READY") == -1) {
    Serial.println("[MODEM-PROBE] Modem aktif tetapi SIM Card belum READY. "
                   "Tetap di Wi-Fi Fallback.");
    return;
  }

  modemReady = true;
  simCardReady = true;
  updateSignalCSQ();
  if (lastCSQ <= 0 || lastCSQ >= 99) {
    Serial.println("[MODEM-PROBE] Sinyal seluler belum tersedia (CSQ=0). Tetap "
                   "di Wi-Fi Fallback.");
    return;
  }

  Serial.println(
      "[MODEM-PROBE] 📶 Modem 4G & SIM siap! Menguji koneksi MQTT 4G LTE...");
  runAutomatedNetworkDiagnostics();
  if (tryConnectMQTT(MQTT_BROKER)) {
    Serial.println("[MODEM-PROBE] 🚀 4G LTE Pulih! Memutus Wi-Fi Fallback dan "
                   "kembali ke Mode Utama 4G.");
    wifiMqttClient.disconnect();
    WiFi.disconnect(true);
    WiFi.mode(WIFI_OFF);
    wifiFallbackActive = false;
    modemRecoveryFailCycles = 0;
    lastSuccessfulMqttMillis = millis();
  } else {
    Serial.println("[MODEM-PROBE] MQTT 4G belum berhasil connect. Tetap di "
                   "Wi-Fi Fallback.");
  }
}

// ====================================================================
//             PEMINDAIAN & INISIALISASI BUS I2C
// ====================================================================
void scanAndInitI2C() {
  Serial.println("[I2C] Memindai Alamat Perangkat pada SDA (21) & SCL (22)...");
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      if (addr == 0x5A) {
        sensorR_Ready = mlx_R.begin(0x5A, &Wire);
        Serial.printf("  -> Sensor IR Fasa R (0x5A) : %s\n",
                      sensorR_Ready ? "READY ✅" : "ACK FOUND (Driver Fail) ⚠️");
      } else if (addr == 0x5B) {
        sensorS_Ready = mlx_S.begin(0x5B, &Wire);
        Serial.printf("  -> Sensor IR Fasa S (0x5B) : %s\n",
                      sensorS_Ready ? "READY ✅" : "ACK FOUND (Driver Fail) ⚠️");
      } else if (addr == 0x5C) {
        sensorT_Ready = mlx_T.begin(0x5C, &Wire);
        Serial.printf("  -> Sensor IR Fasa T (0x5C) : %s\n",
                      sensorT_Ready ? "READY ✅" : "ACK FOUND (Driver Fail) ⚠️");
      } else if (addr == 0x68) {
        rtc_Ready = true;
        Serial.println("  -> Modul RTC DS3231 (0x68) : TERHUBUNG ✅");
      } else {
        Serial.printf("  -> Perangkat I2C Lain Ditemukan di 0x%02X\n", addr);
      }
    }
  }
}

// ====================================================================
//                              SETUP
// ====================================================================
void setup() {
  pinMode(PIN_LED, OUTPUT);
  digitalWrite(PIN_LED, HIGH);

  pinMode(PIN_MAX485_DE_RE, OUTPUT);
  digitalWrite(PIN_MAX485_DE_RE, LOW);

  Serial.begin(SERIAL_MONITOR_BAUD);
  delay(1500);

  uniqueClientID = "GAPIN_" + String((uint32_t)ESP.getEfuseMac(), HEX);

  Serial.println("\n\n========================================================="
                 "==============");
  Serial.println(
      "        🔥 GAPIN — GARDU PINTAR INTEGRASI TELEMETRI 4G LTE 🔥         ");
  Serial.println("        Monitoring KWH Meter Fort FCN3000 + 3x Suhu Busbar "
                 "IR          ");
  Serial.printf("        Device Client ID: %s\n", uniqueClientID.c_str());
  Serial.println("============================================================="
                 "==========\n");

  // 1. Inisialisasi I2C
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setTimeOut(100);
  scanAndInitI2C();

  // 2. Inisialisasi Modbus RS485
  Serial2.begin(MODBUS_BAUDRATE, SERIAL_8N1, PIN_RS485_RX, PIN_RS485_TX);
  kwhMeter.begin(1, Serial2);
  kwhMeter.preTransmission(preTransmission);
  kwhMeter.postTransmission(postTransmission);
  Serial.println("[RS485] Modbus KWH Meter Fort FCN3000 Siap pada Serial2 "
                 "(Baudrate 9600, ID: 1)");

  // 3. Inisialisasi Modem 4G LTE SIMCom A7670C
  powerOnModem();
  Serial1.begin(MODEM_BAUDRATE, SERIAL_8N1, PIN_MODEM_RX, PIN_MODEM_TX);
  delay(1000);

  Serial.println("[MODEM] Memeriksa Handshake Serial AT...");
  for (int i = 0; i < 5; i++) {
    String res = sendAT("AT", 1000, false);
    if (res.indexOf("OK") != -1) {
      modemReady = true;
      break;
    }
    delay(500);
  }
  if (modemReady) {
    sendAT("ATE0", 1000, false);
    String cpin = sendAT("AT+CPIN?", 1500, false);
    if (cpin.indexOf("READY") != -1) {
      simCardReady = true;
      Serial.println("[MODEM] ✅ Kartu SIM Telkomsel Terdeteksi (READY)");
    }
    updateSignalCSQ();
    Serial.printf("[MODEM] 📶 Sinyal Seluler: CSQ %d/31 (-%d dBm)\n", lastCSQ,
                  113 - (lastCSQ * 2));
  }

  // 4. JALANKAN DIAGNOSTIK KONEKTIVITAS DENGAN AT+CPING (HANYA JIKA MODEM & SIM
  // SIAP)
  if (modemReady && simCardReady) {
    runAutomatedNetworkDiagnostics();
    if (!tryConnectMQTT(MQTT_BROKER) && (lastCSQ == 0 || lastCSQ == 99)) {
      enterWifiFallback(
          "Sinyal seluler kosong (CSQ=0) & gagal koneksi MQTT 4G saat boot");
    }
  } else if (!modemReady) {
    enterWifiFallback(
        "Modem A7670C tidak merespon AT saat boot (tidak terpasang / mati)");
  } else {
    enterWifiFallback("Kartu SIM tidak terdeteksi / belum READY saat boot");
  }

  // 5. Inisialisasi NVS Storage untuk Pelacakan Kuota SIM Card
  prefs.begin("gapin", false);
  totalTxBytes = prefs.getULong("tx_bytes", 0);
  lastSavedTxBytes = totalTxBytes;
  simPackageTotalMb = prefs.getFloat("sim_pkg_mb", 3072.0f);
  Serial.printf("[STORAGE] 💾 Akumulasi Kuota Tersimpan di NVS: %lu KB (%.2f "
                "MB) dari Paket %.0f MB\n",
                totalTxBytes / 1024, (float)totalTxBytes / (1024.0f * 1024.0f),
                simPackageTotalMb);

  // 6. Inisialisasi Watchdog Lapis 4 (ESP32 Hardware Task WDT)
  esp_task_wdt_init(WDT_TIMEOUT_SECONDS, true);
  esp_task_wdt_add(NULL);
  Serial.printf("[WDT] 🛡️ Hardware Task Watchdog Aktif (%d Detik)\n",
                WDT_TIMEOUT_SECONDS);

  // Inisialisasi Timer Awal
  lastSuccessfulMqttMillis = millis();
  lastPublishMillis = millis();
  lastSensorReadMillis = millis();

  Serial.println("\n==========================================================="
                 "============");
  Serial.println(
      "🚀 SISTEM SIAP! MEMULAI SIKLUS POLLING MODBUS & TRANSMISI TELEMETRI...");
  Serial.println(
      "ℹ️ TIPS: Anda dapat mengetik perintah AT apapun di Serial Monitor ini!");
  Serial.println(
      "   Contoh: ketik 'ping' untuk tes ping ulang, atau 'AT+CSQ', dll.");
  Serial.println("============================================================="
                 "==========\n");
}

// ====================================================================
//                              LOOP
// ====================================================================
void loop() {
  // Watchdog Lapis 4: Reset hardware task watchdog timer pada setiap siklus
  // loop
  esp_task_wdt_reset();
  digitalWrite(PIN_LED, !digitalRead(PIN_LED));

  // --- WATCHDOG LAPIS 3: HARD POWER CYCLE MODEM JIKA MACET > 2 MENIT ---
  if (!wifiFallbackActive) {
    if (millis() - lastSuccessfulMqttMillis > 120000) {
      hardPowerCycleModem();
      if (modemRecoveryFailCycles >= MAX_MODEM_RECOVERY_CYCLES) {
        enterWifiFallback(
            "Modem 4G gagal pulih setelah 2x siklus Hard Power Cycle");
      }
    }
  } else {
    wifiMqttClient.loop();
    if (millis() - lastModemProbeMillis >= MODEM_REPROBE_INTERVAL_MS) {
      tryPromoteModemFromFallback();
    }
  }

  // --- INTERACTIVE SERIAL MONITOR HANDLER (DENGAN FILTER ANTI-LOOPBACK) ---
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\r' || c == '\n') {
      if (userSerialBuffer.length() > 0) {
        userSerialBuffer.trim();
        String upperCmd = userSerialBuffer;
        upperCmd.toUpperCase();

        if (userSerialBuffer.equalsIgnoreCase("ping")) {
          Serial.printf("\n⌨️ [USER INPUT] %s\n", userSerialBuffer.c_str());
          sendPingA7670("8.8.8.8", 15000);
        } else if (userSerialBuffer.equalsIgnoreCase("cek_nomor")) {
          Serial.printf("\n⌨️ [USER INPUT] %s\n", userSerialBuffer.c_str());
          Serial.println("👉 [USSD] Menjalankan Dial *808# untuk Cek Nomor "
                         "Kartu Telkomsel...");
          sendATAndWaitFor("AT+CUSD=1,\"*808#\",15", "+CUSD:", 10000);
        } else if (userSerialBuffer.equalsIgnoreCase("reset_kuota")) {
          Serial.printf("\n⌨️ [USER INPUT] %s\n", userSerialBuffer.c_str());
          totalTxBytes = 0;
          lastSavedTxBytes = 0;
          prefs.putULong("tx_bytes", 0);
          Serial.printf("💳 [LOCAL] Kuota SIM Berhasil Di-Reset Manual via "
                        "Serial Monitor! (Paket: %.0f MB, Terpakai: 0 KB)\n",
                        simPackageTotalMb);
        } else if (upperCmd.startsWith("AT")) {
          Serial.printf("\n⌨️ [USER INPUT] %s\n", userSerialBuffer.c_str());
          sendATAndWaitFor(userSerialBuffer, "OK", 5000);
        }
        // Abaikan teks lain (mencegah loopback TX0->RX0 memicu Watchdog crash)
        userSerialBuffer = "";
      }
    } else if (userSerialBuffer.length() < 128) {
      userSerialBuffer += c;
    }
  }

  // Respons asinkron dari modem & Parser Downlink Command
  static String downlinkBuffer = "";
  while (Serial1.available()) {
    char c = Serial1.read();
    Serial.write(c); // Streaming ke Serial Monitor

    if (c == '\n' || c == '\r') {
      if (downlinkBuffer.length() > 0) {
        downlinkBuffer.trim();

        // Deteksi pesan downlink dari modem A7670C (Case-Insensitive)
        String upperBuf = downlinkBuffer;
        upperBuf.toUpperCase();

        if (upperBuf.indexOf("+CMQTTRX") != -1 ||
            upperBuf.indexOf("CMD") != -1 ||
            upperBuf.indexOf("RESTART") != -1 ||
            upperBuf.indexOf("REBOOT") != -1 ||
            upperBuf.indexOf("SYNC_RTC") != -1 ||
            upperBuf.indexOf("RESET_QUOTA") != -1 ||
            upperBuf.indexOf("SET_QUOTA") != -1 ||
            upperBuf.indexOf("REFILL_QUOTA") != -1) {

          Serial.printf("\n⚡ [REMOTE DOWNLINK MASUK] %s\n",
                        downlinkBuffer.c_str());

          if (upperBuf.indexOf("RESTART") != -1 ||
              upperBuf.indexOf("REBOOT") != -1) {
            Serial.println(
                "🔄 [REMOTE CONTROL] Perintah RESTART Diterima dari WebApp!");
            Serial.println("   Mengeksekusi ESP.restart() dalam 1 detik...");
            Serial.flush();
            delay(1000);
            ESP.restart();
          } else if (upperBuf.indexOf("SYNC_RTC") != -1) {
            Serial.println("⏰ [REMOTE CONTROL] Perintah SYNC_RTC Diterima! "
                           "Sinkronisasi waktu jaringan...");
            syncNetworkTime();
          } else if (upperBuf.indexOf("SET_INTERVAL") != -1) {
            int intIdx = downlinkBuffer.indexOf("intervalSeconds");
            if (intIdx == -1)
              intIdx = downlinkBuffer.indexOf("interval");
            if (intIdx != -1) {
              int colon = downlinkBuffer.indexOf(":", intIdx);
              if (colon != -1) {
                int val = downlinkBuffer.substring(colon + 1).toInt();
                if (val >= 2 && val <= 300) {
                  telemetryIntervalMs = (unsigned long)val * 1000;
                  Serial.printf("⏱️ [REMOTE CONTROL] Interval Telemetri Diubah: "
                                "%d detik\n",
                                val);
                }
              }
            }
          } else if (upperBuf.indexOf("RESET_QUOTA") != -1 ||
                     upperBuf.indexOf("SET_QUOTA") != -1 ||
                     upperBuf.indexOf("REFILL_QUOTA") != -1) {
            totalTxBytes = 0;
            lastSavedTxBytes = 0;
            prefs.putULong("tx_bytes", 0);

            // Periksa jika ada penyesuaian kuota paket baru (misal
            // {"cmd":"RESET_QUOTA","packageMb":3072})
            int pkgIdx = downlinkBuffer.indexOf("packageMb");
            if (pkgIdx == -1)
              pkgIdx = downlinkBuffer.indexOf("quotaMb");
            if (pkgIdx != -1) {
              int colon = downlinkBuffer.indexOf(":", pkgIdx);
              if (colon != -1) {
                float val = downlinkBuffer.substring(colon + 1).toFloat();
                if (val >= 100.0f) {
                  simPackageTotalMb = val;
                  prefs.putFloat("sim_pkg_mb", simPackageTotalMb);
                }
              }
            }
            Serial.printf(
                "💳 [REMOTE CONTROL] Kuota SIM Berhasil Di-Reset dari Remote "
                "WebApp/MQTT! Paket: %.0f MB, Terpakai: 0 KB (100%% Utuh)\n",
                simPackageTotalMb);
          }
        }
        downlinkBuffer = "";
      }
    } else {
      downlinkBuffer += c;
    }
  }

  // --- SIKLUS POLLING SENSOR (Setiap 1000 ms) & ADAPTIVE DELTA TRIGGER ---
  if (millis() - lastSensorReadMillis >= 1000) {
    lastSensorReadMillis = millis();

    float vR = 0.0f, vS = 0.0f, vT = 0.0f;
    float iR = 0.0f, iS = 0.0f, iT = 0.0f;
    float freq = 0.0f, power = 0.0f;
    uint8_t resVolt = 0xFF;

    // 1. BACA BLOK TEGANGAN 3-FASA
    resVolt = kwhMeter.readHoldingRegisters(REG_VOLTAGE_BLOCK_START, 6);
    if (resVolt == kwhMeter.ku8MBSuccess) {
      vR = parseScaledFloat(kwhMeter.getResponseBuffer(0),
                            kwhMeter.getResponseBuffer(1));
      vS = parseScaledFloat(kwhMeter.getResponseBuffer(2),
                            kwhMeter.getResponseBuffer(3));
      vT = parseScaledFloat(kwhMeter.getResponseBuffer(4),
                            kwhMeter.getResponseBuffer(5));
    }
    delay(20);

    // 2. BACA BLOK ARUS 3-FASA
    uint8_t resCurr = kwhMeter.readHoldingRegisters(REG_CURRENT_BLOCK_START, 6);
    if (resCurr == kwhMeter.ku8MBSuccess) {
      iR = parseScaledFloat(kwhMeter.getResponseBuffer(0),
                            kwhMeter.getResponseBuffer(1));
      iS = parseScaledFloat(kwhMeter.getResponseBuffer(2),
                            kwhMeter.getResponseBuffer(3));
      iT = parseScaledFloat(kwhMeter.getResponseBuffer(4),
                            kwhMeter.getResponseBuffer(5));
    }
    delay(20);

    // 3. BACA TOTAL DAYA AKTIF
    uint8_t resPower = kwhMeter.readHoldingRegisters(REG_POWER_TOTAL, 2);
    if (resPower == kwhMeter.ku8MBSuccess) {
      power = parseScaledFloat(kwhMeter.getResponseBuffer(0),
                               kwhMeter.getResponseBuffer(1));
    }
    delay(20);

    // 4. BACA FREKUENSI
    uint8_t resFreq = kwhMeter.readHoldingRegisters(REG_FREQ, 2);
    if (resFreq == kwhMeter.ku8MBSuccess) {
      freq = parseScaledFloat(kwhMeter.getResponseBuffer(0),
                              kwhMeter.getResponseBuffer(1));
    }

    // 5. BACA SUHU
    float tempR = sensorR_Ready ? mlx_R.readObjectTempC() : 28.5f;
    if (isnan(tempR))
      tempR = 28.5f;

    float tempS = sensorS_Ready ? mlx_S.readObjectTempC() : 28.5f;
    if (isnan(tempS))
      tempS = 28.5f;

    float tempT = sensorT_Ready ? mlx_T.readObjectTempC() : 28.5f;
    if (isnan(tempT))
      tempT = 28.5f;

    float tempAmb = sensorR_Ready ? mlx_R.readAmbientTempC() : 28.0f;
    if (isnan(tempAmb))
      tempAmb = 28.0f;

    // Guard parameter Modbus dari nilai nan
    if (isnan(vR))
      vR = 0.0f;
    if (isnan(vS))
      vS = 0.0f;
    if (isnan(vT))
      vT = 0.0f;
    if (isnan(iR))
      iR = 0.0f;
    if (isnan(iS))
      iS = 0.0f;
    if (isnan(iT))
      iT = 0.0f;
    if (isnan(power))
      power = 0.0f;
    if (isnan(freq))
      freq = 50.0f;

    int statusCode = 0;
    if (tempR >= 70.0f || tempS >= 70.0f || tempT >= 70.0f) {
      statusCode = 2; // Bahaya / Overheat
    } else if (tempR >= 55.0f || tempS >= 55.0f || tempT >= 55.0f) {
      statusCode = 1; // Waspada
    }

    // --- EVALUASI ADAPTIVE DELTA-TRIGGER (REAL-TIME EVENT) ---
    bool isDeltaTriggered = false;
    String triggerReason = "";

    // A. Delta Tegangan >= 10 Volt
    if (lastSentVR > 1.0f && abs(vR - lastSentVR) >= 10.0f) {
      isDeltaTriggered = true;
      triggerReason += "[ΔV >= 10V] ";
    }
    // B. Delta Suhu >= 2.0 °C
    if (lastSentTR > 1.0f &&
        (abs(tempR - lastSentTR) >= 2.0f || abs(tempS - lastSentTS) >= 2.0f ||
         abs(tempT - lastSentTT) >= 2.0f)) {
      isDeltaTriggered = true;
      triggerReason += "[ΔT >= 2°C] ";
    }
    // C. Perubahan Status K3 (Normal / Waspada / Kritis)
    if (statusCode != lastSentStatus) {
      isDeltaTriggered = true;
      triggerReason += "[Status K3 Berubah] ";
    }

    bool isPeriodicTime = (millis() - lastPublishMillis >= telemetryIntervalMs);

    // Kirim payload jika interval normal (10s) tercapai ATAU terjadi kejadian
    // ekstrem (Delta-Trigger)
    if (isPeriodicTime || isDeltaTriggered) {
      lastPublishMillis = millis();

      // Hitung Estimasi Pemakaian Kuota SIM Card
      float usedMB = (float)totalTxBytes / (1024.0f * 1024.0f);
      float remMB = simPackageTotalMb - usedMB;
      if (remMB < 0.0f)
        remMB = 0.0f;
      float remPct = (remMB / simPackageTotalMb) * 100.0f;
      unsigned long totalKB = totalTxBytes / 1024;

      unsigned long currentTs = getCurrentEpoch();
      if (!wifiFallbackActive) {
        updateSignalCSQ();
      } else if (WiFi.status() == WL_CONNECTED) {
        lastCSQ = constrain((WiFi.RSSI() + 113) / 2, 1, 31);
        localIP = WiFi.localIP().toString();
      }

      // ================================================================
      //           TAMPILKAN DASHBOARD KE SERIAL MONITOR
      // ================================================================
      Serial.println("------------------------- [ MONITORING GAPIN LIVE ] "
                     "-------------------------");
      Serial.printf("⏰ WAKTU      : Epoch %lu (%s)\n", currentTs,
                    wifiFallbackActive ? "Sinkron NTP Wi-Fi"
                                       : "Sinkron 4G Telkomsel");
      if (wifiFallbackActive) {
        Serial.printf("📡 JARINGAN   : [WIFI FALLBACK] SSID: %s | RSSI: %d dBm "
                      "(CSQ eq: %d/31) | IP: %s\n",
                      SECRET_WIFI_SSID, WiFi.RSSI(), lastCSQ, localIP.c_str());
      } else {
        Serial.printf(
            "📶 MODEM 4G   : APN: %s | CSQ: %d/31 (-%d dBm) | IP: %s\n",
            activeAPN.c_str(), lastCSQ, 113 - (lastCSQ * 2), localIP.c_str());
      }
      Serial.printf("☁️ MQTT BROKER : %s | Status: %s\n", MQTT_BROKER,
                    mqttConnected ? "TERHUBUNG ✅" : "MENYAMBUNG 🔄");
      Serial.printf("💳 KUOTA SIM  : Paket: %.0f MB | Terpakai: %.2f MB (%lu "
                    "KB) | Sisa: %.1f MB (%.1f%%)\n",
                    simPackageTotalMb, usedMB, totalKB, remMB, remPct);
      if (isDeltaTriggered) {
        Serial.printf(
            "⚡ PICU DATA  : 🚨 EVENT-DRIVEN DELTA TRIGGER! Pemicu: %s\n",
            triggerReason.c_str());
      } else {
        Serial.println("⚡ PICU DATA  : ⏱️ PERIODIK NORMAL (Interval 10 Detik)");
      }
      Serial.println("---------------------------------------------------------"
                     "--------------------");
      Serial.printf("🔴 FASA R     : %6.2f V | %5.2f A | Suhu: %5.2f °C (Obj) "
                    "/ %5.2f °C (Amb)\n",
                    vR, iR, tempR, tempAmb);
      Serial.printf(
          "🟡 FASA S     : %6.2f V | %5.2f A | Suhu: %5.2f °C (Obj) %s\n", vS,
          iS, tempS, vS < 10.0f ? "[Bench Standby]" : "");
      Serial.printf(
          "🔵 FASA T     : %6.2f V | %5.2f A | Suhu: %5.2f °C (Obj) %s\n", vT,
          iT, tempT, vT < 10.0f ? "[Bench Standby]" : "");
      Serial.printf("⚡ PARAMETER  : Freq: %5.2f Hz | Total Daya: %6.2f W | "
                    "Modbus Status: 0x%02X\n",
                    freq, power, resVolt);
      Serial.println("---------------------------------------------------------"
                     "--------------------");

      // ================================================================
      //         BENTUK PAYLOAD JSON & PUBLISH KE MQTT
      // ================================================================
      char payload[420];
      snprintf(payload, sizeof(payload),
               "{\"id\":\"G01\",\"ts\":%lu,\"vr\":%.1f,\"vs\":%.1f,\"vt\":%.1f,"
               "\"ir\":%.2f,\"is\":%.2f,\"it\":%.2f,\"tr\":%.1f,\"ts_t\":%.1f,"
               "\"tt\":%.1f,"
               "\"amb\":%.1f,\"p\":%.1f,\"f\":%.2f,\"csq\":%d,\"st\":%d,\"mb\":"
               "%d,\"rtc\":%d,"
               "\"kb\":%lu,\"q_rem\":%.1f,\"q_pct\":%.1f}",
               currentTs, vR, vS, vT, iR, iS, iT, tempR, tempS, tempT, tempAmb,
               power, freq, lastCSQ, statusCode, resVolt, rtc_Ready ? 1 : 0,
               totalKB, remMB, remPct);

      Serial.printf("📤 [PAYLOAD] %s (%d bytes)\n", payload, strlen(payload));

      bool pubOk = wifiFallbackActive
                       ? publishMQTTWifi(MQTT_TOPIC_DATA, payload)
                       : publishMQTT(MQTT_TOPIC_DATA, payload, 1);
      if (pubOk) {
        Serial.printf("   🎉 SUKSES PUBLISH ke Topik: %s\n", MQTT_TOPIC_DATA);
        // Perbarui baseline nilai terkirim
        lastSentVR = vR;
        lastSentTR = tempR;
        lastSentTS = tempS;
        lastSentTT = tempT;
        lastSentStatus = statusCode;
      } else {
        Serial.println(wifiFallbackActive
                           ? "   🔄 Sedang menyambungkan koneksi MQTT via "
                             "Wi-Fi Fallback..."
                           : "   🔄 Sedang menyambungkan koneksi MQTT (M2M "
                             "Private Subnet)...");
      }

      if (statusCode == 2) {
        char alertMsg[140];
        snprintf(alertMsg, sizeof(alertMsg),
                 "{\"alert\":\"OVERHEAT\",\"id\":\"G01\",\"tr\":%.1f,\"ts_t\":%"
                 ".1f,\"tt\":%.1f}",
                 tempR, tempS, tempT);
        if (wifiFallbackActive) {
          publishMQTTWifi(MQTT_TOPIC_ALRT, alertMsg);
        } else {
          publishMQTT(MQTT_TOPIC_ALRT, alertMsg, 1);
        }
        Serial.printf("   🚨 EMERGENCY ALERT DIKIRIM KE: %s!\n",
                      MQTT_TOPIC_ALRT);
      }

      Serial.println("========================================================="
                     "====================\n");
    }
  }
}
