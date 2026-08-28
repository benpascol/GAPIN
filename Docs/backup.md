#include <Arduino.h>
#include <ModbusMaster.h>

// Definisikan Pin untuk Modul MAX485
#define RXD2 16
#define TXD2 17
#define MAX485_RE_DE 4

ModbusMaster node;

void preTransmission() {
  digitalWrite(MAX485_RE_DE, 1);
}

void postTransmission() {
  digitalWrite(MAX485_RE_DE, 0);
}

void setup() {
  Serial.begin(115200);
  pinMode(MAX485_RE_DE, OUTPUT);
  digitalWrite(MAX485_RE_DE, 0);

  Serial2.begin(9600, SERIAL_8N1, RXD2, TXD2);
  node.begin(1, Serial2);
  node.preTransmission(preTransmission);
  node.postTransmission(postTransmission);

  Serial.println("KWH Meter Fort FCN3000 Ready!");
  Serial.println("Mengambil data Tegangan Phase R...");
}

void loop() {
  uint8_t result;
  
  Serial.println("======================================");
  
  // 1. MEMBACA TEGANGAN (VOLTAGE) PHASE R
  // KOREKSI MANUAL: Buku pabrik salah ketik 0x0044, data aslinya di 0x0042!
  result = node.readHoldingRegisters(0x0042, 2);
  if (result == node.ku8MBSuccess) {
    uint32_t rawData = (node.getResponseBuffer(0) << 16) | node.getResponseBuffer(1);
    float voltageR = rawData / 10000.0;
    Serial.print("Tegangan Phase R : ");
    Serial.print(voltageR, 2);
    Serial.println(" Volt");
  } else {
    Serial.print("Gagal membaca Tegangan. Error: 0x");
    Serial.println(result, HEX);
  }

  // 2. MEMBACA ARUS (CURRENT) PHASE R
  // KOREKSI MANUAL: Buku pabrik tulis 0x0058, karena semua geser mundur 2, ini jadi 0x0056
  delay(300); // Jeda santai biar nggak Timeout
  result = node.readHoldingRegisters(0x0056, 2);
  if (result == node.ku8MBSuccess) {
    uint32_t rawData = (node.getResponseBuffer(0) << 16) | node.getResponseBuffer(1);
    float currentR = rawData / 10000.0;
    Serial.print("Arus Phase R     : ");
    Serial.print(currentR, 2);
    Serial.println(" Ampere");
  } else {
    Serial.print("Gagal membaca Arus. Error: 0x");
    Serial.println(result, HEX);
  }

  Serial.println("======================================");
  delay(2000); // Tunggu 2 detik sebelum ngukur lagi
}