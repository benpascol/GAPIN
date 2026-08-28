#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MLX90614.h>

// Definisi Pin I2C ESP32
#define I2C_SDA 21
#define I2C_SCL 22
#define LED_PIN 2  // LED Biru Onboard ESP32

Adafruit_MLX90614 mlx = Adafruit_MLX90614();
bool mlxFound = false;

void scanI2CBus() {
  Serial.println("\n[SCANNER] Memindai seluruh alamat I2C (0x01 - 0x7F)...");
  byte count = 0;
  for (byte i = 1; i < 127; i++) {
    Wire.beginTransmission(i);
    byte error = Wire.endTransmission();
    if (error == 0) {
      Serial.print("  -> DITEMUKAN: 0x");
      if (i < 16) Serial.print("0");
      Serial.print(i, HEX);
      if (i == 0x5A) Serial.print(" (Sensor Suhu MLX90614 / GY-906)");
      if (i == 0x68) Serial.print(" (RTC DS3231)");
      Serial.println();
      count++;
    }
  }
  if (count == 0) {
    Serial.println("  -> [HASIL]: Tidak ada perangkat I2C yang terdeteksi!");
    Serial.println("  -> Tips: Cek apakah kabel SDA di GPIO 21, SCL di GPIO 22, VCC di 3.3V, GND di GND.");
  } else {
    Serial.printf("  -> [HASIL]: Selesai. Total %d perangkat ditemukan.\n", count);
  }
  Serial.println("--------------------------------------------------\n");
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH); // Nyalakan LED tanda booting

  Serial.begin(115200);
  delay(2000); // Jeda 2 detik agar Serial Monitor laptop siap menangkap teks

  Serial.println("\n\n==================================================");
  Serial.println("  🔥 ESP32 BOOTING BERHASIL! (GAPIN SENSOR TEST)  ");
  Serial.println("==================================================");

  // 1. Inisialisasi I2C dengan Timeout Anti-Hang
  Serial.println("[1] Menginisialisasi Bus I2C pada SDA=21, SCL=22...");
  Wire.begin(I2C_SDA, I2C_SCL);
  Wire.setTimeOut(100); // Batas waktu 100ms agar tidak macet/hang jika kabel longgar

  // 2. Jalankan I2C Scanner
  scanI2CBus();

  // 3. Inisialisasi Sensor MLX90614
  Serial.println("[2] Menghubungkan ke Sensor MLX90614 di Alamat 0x5A...");
  if (mlx.begin(0x5A, &Wire)) {
    mlxFound = true;
    Serial.println("  -> [STATUS]: MLX90614 SIAP DIGUNAKAN! ✅\n");
  } else {
    mlxFound = false;
    Serial.println("  -> [STATUS]: Gagal inisialisasi MLX90614! ❌\n");
  }
}

void loop() {
  // Kedipkan LED onboard sebagai tanda sistem berjalan normal (Heartbeat)
  digitalWrite(LED_PIN, !digitalRead(LED_PIN));

  if (mlxFound) {
    double ambientTemp = mlx.readAmbientTempC();
    double objectTemp = mlx.readObjectTempC();

    Serial.print("🌡️ Suhu Udara (Ambient): ");
    Serial.print(ambientTemp, 2);
    Serial.print(" °C   |   🎯 Suhu Target Objek: ");
    Serial.print(objectTemp, 2);
    Serial.println(" °C");
  } else {
    Serial.println("⏳ Menunggu sensor terhubung... (Coba periksa kabel jumper)");
    // Coba re-scan jika belum ketemu
    scanI2CBus();
    if (mlx.begin(0x5A, &Wire)) {
      mlxFound = true;
      Serial.println("✅ Sensor MLX90614 akhirnya terdeteksi!");
    }
  }

  delay(1000);
}