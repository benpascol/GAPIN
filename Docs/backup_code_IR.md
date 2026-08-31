#include <Adafruit_MLX90614.h>
#include <Arduino.h>
#include <Wire.h>


#define I2C_SDA 21
#define I2C_SCL 22
#define LED_PIN 2

// 3 Objek Sensor untuk 3 Fasa Listrik
Adafruit_MLX90614 mlx_R = Adafruit_MLX90614(); // Fasa R (Default: 0x5A)
Adafruit_MLX90614 mlx_S = Adafruit_MLX90614(); // Fasa S (Target : 0x5B)
Adafruit_MLX90614 mlx_T = Adafruit_MLX90614(); // Fasa T (Target : 0x5C)

bool found_R = false;
bool found_S = false;
bool found_T = false;

// Fungsi Kalkulasi CRC-8 PEC untuk SMBus Melexis MLX90614
byte calculatePEC(byte *data, byte len) {
  byte crc = 0;
  for (byte i = 0; i < len; i++) {
    crc ^= data[i];
    for (byte j = 0; j < 8; j++) {
      if (crc & 0x80)
        crc = (crc << 1) ^ 0x07;
      else
        crc <<= 1;
    }
  }
  return crc;
}

// Fungsi Mengubah Alamat I2C Internal EEPROM Sensor MLX90614
bool changeMLXAddress(byte currentAddr, byte newAddr) {
  Serial.printf(
      "\n[PROSES] Mencoba mengubah alamat sensor dari 0x%02X ke 0x%02X...\n",
      currentAddr, newAddr);

  // 1. Hapus isi EEPROM register 0x2E (tulis 0x0000)
  byte eraseCmd[4] = {(byte)(currentAddr << 1), 0x2E, 0x00, 0x00};
  byte erasePec = calculatePEC(eraseCmd, 4);

  Wire.beginTransmission(currentAddr);
  Wire.write(0x2E);
  Wire.write(0x00);
  Wire.write(0x00);
  Wire.write(erasePec);
  if (Wire.endTransmission() != 0) {
    Serial.println("❌ Gagal menghapus register alamat lama!");
    return false;
  }
  delay(20); // Tunggu proses erase EEPROM selesai

  // 2. Tulis alamat baru ke EEPROM register 0x2E
  byte writeCmd[4] = {(byte)(currentAddr << 1), 0x2E, newAddr, 0x00};
  byte writePec = calculatePEC(writeCmd, 4);

  Wire.beginTransmission(currentAddr);
  Wire.write(0x2E);
  Wire.write(newAddr);
  Wire.write(0x00);
  Wire.write(writePec);
  if (Wire.endTransmission() != 0) {
    Serial.println("❌ Gagal menulis alamat baru ke EEPROM!");
    return false;
  }
  delay(20); // Tunggu proses write EEPROM selesai

  Serial.println("✅ ALAMAT BERHASIL DIUBAH!");
  Serial.println("👉 PENTING: Cabut kabel daya sensor (VCC) selama 3 detik "
                 "lalu pasang lagi agar alamat baru aktif!\n");
  return true;
}

// Fungsi Memindai Seluruh Alamat I2C
void scanI2C() {
  found_R = false;
  found_S = false;
  found_T = false;

  Serial.println("\n----------------- HASIL SCAN I2C BUS -----------------");
  byte count = 0;
  for (byte i = 1; i < 127; i++) {
    Wire.beginTransmission(i);
    if (Wire.endTransmission() == 0) {
      Serial.printf("  📍 Ditemukan Perangkat: 0x%02X", i);
      if (i == 0x5A) {
        Serial.print(" -> Sensor IR FASA R");
        found_R = true;
      } else if (i == 0x5B) {
        Serial.print(" -> Sensor IR FASA S");
        found_S = true;
      } else if (i == 0x5C) {
        Serial.print(" -> Sensor IR FASA T");
        found_T = true;
      } else if (i == 0x68) {
        Serial.print(" -> Modul RTC DS3231");
      }
      Serial.println();
      count++;
    }
  }
  if (count == 0) {
    Serial.println("  ❌ Tidak ada perangkat I2C yang terhubung!");
  }
  Serial.println("------------------------------------------------------\n");
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  delay(2000);

  Serial.println("\n========================================================");
  Serial.println("   GAPIN — PENGUJIAN 3 SENSOR INFRARED (FASA R, S, T)   ");
  Serial.println("========================================================");
  Serial.println("Ketik perintah di Serial Monitor jika ingin ubah alamat:");
  Serial.println(
      "  [Ketik '1'] -> Ubah sensor yang terpasang ke 0x5B (Fasa S)");
  Serial.println(
      "  [Ketik '2'] -> Ubah sensor yang terpasang ke 0x5C (Fasa T)");
  Serial.println("  [Ketik 's'] -> Scan ulang jalur I2C");
  Serial.println("========================================================\n");

  Wire.begin(I2C_SDA, I2C_SCL);
  Wire.setTimeOut(100);

  scanI2C();

  // Inisialisasi masing-masing sensor jika ditemukan
  if (found_R)
    mlx_R.begin(0x5A, &Wire);
  if (found_S)
    mlx_S.begin(0x5B, &Wire);
  if (found_T)
    mlx_T.begin(0x5C, &Wire);
}

void loop() {
  digitalWrite(LED_PIN, !digitalRead(LED_PIN)); // Heartbeat LED

  // Cek jika pengguna mengetik perintah di Serial Monitor
  if (Serial.available() > 0) {
    char cmd = Serial.read();
    if (cmd == '1') {
      changeMLXAddress(
          0x00, 0x5B); // Gunakan universal broadcast 0x00 untuk ubah ke 0x5B
      scanI2C();
    } else if (cmd == '2') {
      changeMLXAddress(
          0x00, 0x5C); // Gunakan universal broadcast 0x00 untuk ubah ke 0x5C
      scanI2C();
    } else if (cmd == 's' || cmd == 'S') {
      scanI2C();
      if (found_R)
        mlx_R.begin(0x5A, &Wire);
      if (found_S)
        mlx_S.begin(0x5B, &Wire);
      if (found_T)
        mlx_T.begin(0x5C, &Wire);
    }
  }

  // Jika ketiga sensor sudah memiliki alamat berbeda (0x5A, 0x5B, 0x5C)
  if (found_R || found_S || found_T) {
    Serial.print("📊 [SUHU BUSBAR] ");

    if (found_R) {
      Serial.printf(" | Fasa R (0x5A): %5.2f °C", mlx_R.readObjectTempC());
    } else {
      Serial.print(" | Fasa R (0x5A): [OFFLINE]");
    }

    if (found_S) {
      Serial.printf(" | Fasa S (0x5B): %5.2f °C", mlx_S.readObjectTempC());
    } else {
      Serial.print(" | Fasa S (0x5B): [OFFLINE]");
    }

    if (found_T) {
      Serial.printf(" | Fasa T (0x5C): %5.2f °C", mlx_T.readObjectTempC());
    } else {
      Serial.print(" | Fasa T (0x5C): [OFFLINE]");
    }

    Serial.println();
  } else {
    Serial.println("⏳ Belum ada sensor yang terdeteksi. Hubungkan sensor ke "
                   "SDA (21) & SCL (22)...");
  }

  delay(1000);
}