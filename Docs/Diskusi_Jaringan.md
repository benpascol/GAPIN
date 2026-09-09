Mengenai *tunneling* (seperti ngrok atau FRP) dengan port 1883, langkah ini **sangat tidak aman dan berisiko tinggi** jika Mini PC berada di jaringan PLN:

* **Data Telanjang (Cleartext):** Port 1883 bawaan tidak memakai enkripsi. Data telemetri yang lewat di server *tunneling* pihak ketiga bisa dibaca langsung tanpa proteksi.
* **Risiko Pelanggaran Jaringan PLN:** Membuat *reverse tunnel* dari dalam jaringan kantor PLN ke internet luar bakal dianggap sebagai *backdoor* (pintu belakang tidak resmi) oleh tim IT/Cybersecurity PLN, yang bisa membuat koneksi Mini PC kamu langsung diblokir atau kena audit keamanan.

Berikut opsi arsitektur paling aman, bersih, dan tidak melanggar aturan jaringan:

**Solusi Paling Secure: Private Managed MQTT Broker + MQTTS (TLS 8883) + Auth**

Daripada memaksakan traffic masuk menembus firewall PLN, biarkan Mini PC mengambil data secara keluar (*outbound*).

```
[ ESP32 + Telkomsel ] 
        │
        ▼ (MQTTS Port 8883 / Terenkripsi TLS + User/Pass)
[ Private Cloud Broker (HiveMQ Cloud / Private VPS) ]
        ▲
        │ (Koneksi Outbound / Menarik Data)
[ Mini PC di Jaringan PLN (Worker Script) ] ──► [ PostgreSQL Lokal ]
        ▲
        │ (Tailscale Mesh Terenkripsi)
[ Laptop Kamu (Remote Setup) ]

```

**Alasan arsitektur ini paling aman:**

* **Koneksi Hanya Satu Arah Keluar (Outbound Egress):** Mini PC di jaringan PLN bertindak murni sebagai *client* penarik data (*subscriber*). Firewall kantor PLN umumnya mengizinkan koneksi keluar lewat port TLS/SSL. Kamu sama sekali tidak butuh *port forwarding*, tidak perlu buka port masuk (*inbound*), dan tidak butuh IP publik di Mini PC.
* **Terenkripsi Penuh di Udara (MQTTS Port 8883):** ESP32 mengirim data ke broker menggunakan port 8883 yang diproteksi sertifikat SSL/TLS. Data tegangan, arus, dan suhu busbar diacak sejak keluar dari modem A7670C.


* **Hak Akses Ketat (Username, Password & ACL):** Broker privat mewajibkan otentikasi. Hanya ESP32 kamu yang diizinkan melempar data ke topik `gapin/gardu/G01/telemetry`, dan hanya Mini PC kamu yang diizinkan membaca topik tersebut. Orang lain di internet tidak bisa membaca maupun menyuntikkan data palsu.


* **Mini PC Tetap Kedap (Zero Open Port):** Di Mini PC, PostgreSQL (`5432`) dan service lainnya cukup diikat ke `localhost`. Tidak ada satu pun port yang terekspos ke jaringan LAN PLN maupun internet luar. Akses remote untuk kamu tetap lewat jalur privat Tailscale.

**Pilihan Penyedia Private Broker:**

* **HiveMQ Cloud Serverless (Rekomendasi Utama - Gratis & Praktis):** Menyediakan kluster privat gratis permanen hingga 100 perangkat, otomatis mewajibkan koneksi MQTTS TLS port 8883, serta memiliki panel web untuk mengatur *username/password* perangkat.
* **Private VPS Sendiri (Opsional):** Jika punya budget sewa VPS murah, pasang Mosquitto dengan sertifikat SSL Let's Encrypt.

**Lapisan Keamanan Tambahan: Payload Encryption (AES-128)**

Kalau kamu ingin standar keamanan yang lebih tinggi lagi, enkripsi string JSON telemetri langsung di ESP32 menggunakan kunci simetris AES sebelum dikirim:

* Payload yang terkirim di MQTT hanya berupa teks acak terenkripsi.
* Begitu data ditarik oleh script *worker* di Mini PC, teks tersebut didekripsi memakai kunci yang sama, baru kemudian dimasukkan ke database PostgreSQL.
* Dengan metode ini, bahkan pihak pengelola broker sekalipun tidak bisa melihat angka tegangan atau kondisi trafo PLN kamu.


