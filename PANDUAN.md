# 📘 PANDUAN LENGKAP PENGGUNA & TIM PENERUS GAPIN (DARI NOL)

**Panduan Operasional, Setup Tools, Git/GitHub, & Pemeliharaan Sistem — PT PLN (Persero) UP3 Mojokerto**

> [!NOTE]
> **Untuk Siapa Dokumen Ini Dibuat?**  
> Dokumen ini ditulis khusus bagi teknisi, staf IT, atau tim penerus PT PLN (Persero) yang **belum terbiasa menggunakan Git, GitHub, VS Code, PlatformIO, Node.js, KiCad, maupun Android Studio** dan bekerja secara manual (*native*) tanpa asisten AI. Ikuti langkah demi langkah secara berurutan dari atas ke bawah.

---

## DAFTAR ISI

1. [Mengenal Git & GitHub (Mengapa Wajib Dipakai di PLN?)](#1-mengenal-git--github-mengapa-wajib-dipakai-di-pln)
2. [Tutorial Git & GitHub dari Nol sampai Bisa Commit & Push](#2-tutorial-git--github-dari-nol-sampai-bisa-commit--push)
3. [Peta Lengkap Isi Folder Repositori GAPIN](#3-peta-lengkap-isi-folder-repositori-gapin)
4. [Instalasi & Cara Pakai Tools Utama (VS Code, PlatformIO, Node.js, KiCad, Android Studio)](#4-instalasi--cara-pakai-tools-utama)
5. [Setup Layanan Cloud: EMQX Broker & Google Drive OAuth2](#5-setup-layanan-cloud-emqx-broker--google-drive-oauth2)
6. [Checklist *Smoke Test* Mandiri (Memastikan Semua Komponen Berjalan)](#6-checklist-smoke-test-mandiri)
7. [Glosarium, Kamus Error Umum (*FAQ*), & SOP Admin PLN](#7-glosarium-kamus-error-umum-faq--sop-admin-pln)

---

## 1. Mengenal Git & GitHub (Mengapa Wajib Dipakai di PLN?)

Banyak orang mengira kode program cukup disimpan di flashdisk atau Google Drive. Untuk proyek rekayasa seperti **GAPIN** (yang menggabungkan kode C++ ESP32, Backend Node.js, Web Next.js, Android Kotlin, dan Desain PCB KiCad), penyimpanan biasa sangat berisiko.

### 4 Manfaat Utama Git & GitHub untuk Proyek PLN
1. **Backup Cloud Otomatis Anti-Hilang:** Seluruh riwayat kode tersimpan aman di server GitHub (`github.com/benpascol/GAPIN`). Jika laptop kerja rusak, terformat, atau hilang, tim tinggal mengunduh ulang repositori dan semua kode kembali utuh.
2. **Mesin Waktu (*Version Control* & *Rollback*):** Setiap perubahan dicatat lengkap beserta tanggal dan penjelasannya. Jika suatu hari perubahan kode menyebabkan alat error, tim bisa membalikkan kode ke versi kemarin yang masih normal hanya dengan satu perintah.
3. **Pemantauan Keaktifan & Kinerja Pekerja secara Transparan:**
   - Melalui menu **Insights $\to$ Contributors** dan **Commits** di GitHub (atau perintah `git log`), koordinator/supervisor PLN dapat memantau siapa yang aktif mengerjakan modul tertentu, kapan perubahan dilakukan, dan baris kode apa saja yang diperbarui.
   - Setiap pekerja memiliki identitas sendiri (`user.name` dan `user.email`) pada setiap *commit*, sehingga pembagian tanggung jawab (*audit trail*) tercatat jelas.
4. **Kerja Paralel Tanpa Saling Menimpa (*Branching*):**
   - Branch **`main`**: versi stabil yang sudah teruji dan siap pakai. **Dilarang edit langsung di `main`.**
   - Branch **`develop`**: tempat menggabungkan pekerjaan terbaru tim sebelum dirilis ke `main` lewat **Pull Request**.

---

## 2. Tutorial Git & GitHub dari Nol sampai Bisa Commit & Push

### Langkah 1: Daftar Akun GitHub
1. Buka **[https://github.com](https://github.com)** lalu klik **Sign up**.
2. Gunakan email aktif (email kantor PLN atau email pribadi tim) dan buat username yang jelas.
3. Minta pemilik repositori (`benpascol`) menambahkan username Anda ke menu **Settings $\to$ Collaborators**, *atau* klik tombol **Fork** di kanan atas halaman `https://github.com/benpascol/GAPIN` untuk membuat salinan di akun Anda sendiri.

### Langkah 2: Download & Install Git di Windows
1. Unduh **Git for Windows** dari **[https://git-scm.com/download/win](https://git-scm.com/download/win)** (pilih *64-bit Git for Windows Setup*).
2. Jalankan installer-nya, klik **Next** terus dengan pengaturan bawaan (*default*), dan pastikan bagian **Git Credential Manager** tetap tercentang agar login GitHub otomatis muncul lewat browser.
3. Setelah selesai, buka **PowerShell** atau **Command Prompt (CMD)** lalu cek apakah Git sudah terpasang:
   ```powershell
   git --version
   ```
   Jika muncul tulisan seperti `git version 2.xx.x`, berarti instalasi berhasil.

### Langkah 3: Atur Identitas Pekerja (Wajib 1× Saja)
Jalankan 2 perintah ini di PowerShell (ganti dengan nama dan email akun GitHub Anda):
```powershell
git config --global user.name "Nama Anda"
git config --global user.email "email_github_anda@gmail.com"
```

### Langkah 4: Mengunduh Repositori (`git clone`)
1. Buat folder kerja di drive Anda (misalnya `D:\Kerja_PLN`).
2. Klik kanan di dalam folder tersebut $\to$ pilih **Open in Terminal** (atau buka PowerShell lalu `cd D:\Kerja_PLN`), kemudian jalankan:
   ```powershell
   git clone https://github.com/benpascol/GAPIN.git
   cd GAPIN
   ```
3. Pindah ke branch **`develop`** (tempat kerja pengembangan):
   ```powershell
   git checkout develop
   ```

### Langkah 5: Mengambil Update Terbaru (`git pull`)
Sebelum mulai bekerja setiap hari, **selalu** tarik pembaruan terbaru dari rekan tim agar kode Anda tidak tertinggal:
```powershell
git pull origin develop
```

### Langkah 6: Menyimpan & Mengirim Perubahan (`add` $\to$ `commit` $\to$ `push`)
Setelah selesai mengedit file di laptop Anda:
```powershell
# 1. Cek file apa saja yang baru diubah
git status

# 2. Tandai file yang mau disimpan (atau `git add .` untuk semua file yang berubah)
git add nama_file_yang_diubah

# 3. Simpan ke riwayat lokal dengan pesan yang jelas
git commit -m "fix(firmware): sesuaikan interval baca sensor suhu"

# 4. Kirim ke server GitHub
git push origin develop
```

> [!TIP]
> **Saat `git push` Pertama Kali Muncul Jendela Login:**  
> GitHub tidak menerima password akun biasa di terminal. Saat jendela **Git Credential Manager** muncul, pilih **Sign in with your browser**, lalu klik **Authorize** di browser Anda. Setelah itu laptop Anda otomatis teringat untuk push berikutnya.
>
> **Alternatif Tanpa Mengetik Perintah (GUI):** Jika Anda lebih nyaman memakai tampilan tombol visual, unduh **[GitHub Desktop](https://desktop.github.com/)**, login akun GitHub, pilih **File $\to$ Add local repository** $\to$ arahkan ke folder `GAPIN`.

### Langkah 7: Menggabungkan `develop` ke `main` (Pull Request)
Jika perubahan di `develop` sudah diuji dan aman:
1. Buka halaman `https://github.com/benpascol/GAPIN` di browser.
2. Klik tab **Pull requests** $\to$ **New pull request**.
3. Pastikan arahnya **`base: main` $\leftarrow$ `compare: develop`**.
4. Klik **Create pull request**, isi judul & ringkasan perubahan, lalu klik **Merge pull request** $\to$ **Confirm merge**. *(Jangan hapus branch `develop` setelah merge).*

---

## 3. Peta Lengkap Isi Folder Repositori GAPIN

| Folder / File | Fungsi Utama | Status / Aturan Edit |
| :--- | :--- | :--- |
| `README.md` | Halaman depan proyek, ringkasan arsitektur & *Quick Start* | Boleh diedit saat ada perubahan fitur besar |
| `BLUEPRINT.md` | Kitab teknis lengkap: pinout PCB `J1`–`J11`, fisika komponen, bedah kode, BOM, & Bab 8 lanjutan | Rujukan utama tim teknik |
| `PANDUAN.md` | Dokumen ini — panduan dari nol untuk pemula tanpa AI agent | Rujukan utama setup awal |
| `RULEBOOK.md` | Aturan wajib Gitflow, standar kode, & keamanan kredensial | Wajib dipatuhi seluruh tim |
| `WHITEBOARD.md` | Catatan progres historis & *Roadmap 4 Pilar* | Diperbarui setiap selesai milestone |
| `Code/Firmware/` | Kode C++ **ESP32** (`src/main.cpp`, `platformio.ini`) + `simulator/` | Edit `main.cpp`; **jangan commit `include/secrets.h`** |
| `Code/backend/` | Peladen **Node.js Express** (`server.js`, `mqttCollector.js`, `db.js`, `gdriveSync.js`) | **Jangan commit `.env`, `*.db`, atau `data/gdrive_tokens.json`** |
| `Code/webapp/` | Web Dashboard **Next.js 16** (`src/app/`, `src/components/`, `src/context/`, `src/lib/`) | **Jangan commit `.env.local`** |
| `Code/aplikasi/` | Aplikasi Mobile **Android Kotlin** (`app/src/main/java/com/pln/gapin/`) | Buka dengan Android Studio (JVM 21) |
| `DesainPCB/` | File desain **KiCad 10** (`DesainPCB.kicad_pro`, `.kicad_sch`, `.kicad_pcb`) & `Gerber_GAPIN_Production_Ready.zip` | Siap cetak pabrik (0 DRC Error) |
| `Docs/` | Datasheet PDF komponen (`ESP32`, `A7670`, `DS3231`, `MAX485`), PRD, & `Blueprint_Assets/` | File referensi & aset gambar |

---

## 4. Instalasi & Cara Pakai Tools Utama

### 4.1 Visual Studio Code & Ekstensi Wajib
1. Unduh dan install **[Visual Studio Code](https://code.visualstudio.com/)**.
2. Buka folder `GAPIN` di VS Code: **File $\to$ Open Folder... $\to$ pilih folder `GAPIN`**.
3. Klik ikon **Extensions** di bilah kiri (atau tekan `Ctrl + Shift + X`), lalu cari dan klik **Install** pada ekstensi berikut:

| Nama Ekstensi | Kegunaan untuk Proyek GAPIN |
| :--- | :--- |
| **PlatformIO IDE** *(by PlatformIO)* | Untuk mengompilasi (*Build*), mengunggah (*Upload*), dan membuka *Serial Monitor* kode ESP32 (`Code/Firmware`). |
| **C/C++** *(by Microsoft)* | Menyorot error sintaks dan membantu navigasi kode `main.cpp`. |
| **ESLint** *(by Microsoft)* | Menangkap kesalahan penulisan JavaScript/TypeScript pada `Code/backend` dan `Code/webapp`. |
| **Tailwind CSS IntelliSense** | Membantu melihat pratinjau warna & kelas styling UI di Web Dashboard. |
| **Git Graph** *(opsional, sangat membantu)* | Menampilkan grafik visual *branch* `main`/`develop` dan riwayat *commit* tim secara rapi di dalam VS Code. |

---

### 4.2 Driver USB ESP32 & Cara Upload Firmware (PlatformIO)
1. **Pasang Driver USB-to-Serial:**
   - Cek chip kecil di dekat port USB board ESP32 Anda: jika bertuliskan `CP2102`, unduh **[CP210x Universal Windows Driver](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers)**; jika `CH340`, unduh driver **CH340SER**.
   - Colokkan ESP32 ke laptop $\to$ buka **Device Manager** Windows $\to$ bagian **Ports (COM & LPT)**. Pastikan muncul port baru (misal `Silicon Labs CP210x USB to UART Bridge (COM3)`).
2. **Buka Project Firmware:**
   - Di VS Code, buka folder `GAPIN\Code\Firmware` sebagai folder tersendiri (*File $\to$ Open Folder*) agar ikon PlatformIO muncul di bilah biru paling bawah. Tunggu 1–3 menit pada pembukaan pertama sampai PlatformIO selesai mengunduh *toolchain* ESP32.
3. **Siapkan File Rahasia (`secrets.h`):**
   - Salin `Code/Firmware/include/secrets.h.example` menjadi `Code/Firmware/include/secrets.h`, lalu isi `SECRET_MQTT_BROKER`, `SECRET_MQTT_USER`, `SECRET_MQTT_PASS`, serta `SECRET_WIFI_SSID` / `SECRET_WIFI_PASS`.
4. **Build, Upload, & Monitor:**
   - Klik ikon **centang (`✓`)** di bilah bawah untuk **Build** (memastikan kode tidak error).
   - Klik ikon **panah kanan (`→`)** di bilah bawah untuk **Upload** ke ESP32.
   - Klik ikon **steker (`🔌`)** di bilah bawah untuk membuka **Serial Monitor** (`115200 baud`).

---

### 4.3 Node.js LTS untuk Backend & Web Dashboard
1. Unduh dan install **[Node.js versi LTS](https://nodejs.org/)** (klik *Next* sampai selesai).
2. Tutup lalu buka ulang terminal/VS Code, lalu verifikasi:
   ```powershell
   node -v
   npm -v
   ```
3. **Jalankan Backend (Terminal 1):**
   ```powershell
   cd D:\Kerja_PLN\GAPIN\Code\backend
   copy .env.example .env
   # Buka .env di VS Code lalu isi kredensial EMQX & Google OAuth2
   npm install
   npm start
   ```
   Biarkan terminal ini tetap terbuka (`⚡ GAPIN Backend Server listening on http://localhost:5000`).
4. **Jalankan Web Dashboard (Terminal 2 — klik ikon `+` di panel terminal VS Code):**
   ```powershell
   cd D:\Kerja_PLN\GAPIN\Code\webapp
   copy .env.example .env.local
   # Buka .env.local di VS Code lalu isi NEXT_PUBLIC_MQTT_*
   npm install
   npm run dev
   ```
   Setelah muncul `✓ Ready`, buka browser ke **`http://localhost:3000`**.

---

### 4.4 KiCad 10 untuk Membuka Desain PCB & Export Gerber
1. Unduh dan install **[KiCad (versi 8 atau 10)](https://www.kicad.org/download/windows/)**.
2. Buka KiCad $\to$ **File $\to$ Open Project...** $\to$ pilih `GAPIN\DesainPCB\DesainPCB.kicad_pro`.
3. **Cara Mengoperasikan:**
   - **Schematic Editor (ikon op-amp):** Untuk melihat atau mengedit diagram sambungan logis (`DesainPCB.kicad_sch`).
   - **PCB Editor (ikon IC hijau):** Untuk melihat jalur tembaga 2-layer (`DesainPCB.kicad_pcb`). Tekan **`Alt + 3`** pada keyboard untuk melihat pratinjau **3D Viewer** papan PCB!
   - **Cek Error Desain (DRC):** Di PCB Editor klik menu **Inspect $\to$ Design Rules Checker $\to$ Run DRC**. Desain GAPIN saat ini sudah bersih (**0 Errors**).
   - **Export File Pabrik (Gerber & Drill):**
     1. Di PCB Editor, klik **File $\to$ Fabrication Outputs $\to$ Gerbers (.gbr)...** $\to$ klik **Plot** (arahkan ke folder output).
     2. Klik **Generate Drill Files...** $\to$ klik **Generate Drill File**.
     3. Kompres seluruh isi folder hasil export menjadi `.zip` (atau langsung gunakan file yang sudah siap di `DesainPCB/Gerber_GAPIN_Production_Ready.zip`) untuk diunggah ke website pabrik PCB (JLCPCB / PCBWay).

---

### 4.5 Android Studio untuk Aplikasi Mobile (`Code/aplikasi`)
1. Unduh dan install **[Android Studio](https://developer.android.com/studio)**.
2. Buka Android Studio $\to$ klik **Open** $\to$ arahkan ke folder `GAPIN\Code\aplikasi`.
3. **Pengaturan Wajib (Agar Gradle Tidak Error):**
   - Masuk ke **File $\to$ Settings $\to$ Build, Execution, Deployment $\to$ Build Tools $\to$ Gradle**.
   - Pada bagian **Gradle JDK**, pilih **`Use JVM 21`** (atau *JetBrains Runtime 21*).
4. Tunggu proses *Gradle Sync* selesai di kanan bawah, lalu hubungkan HP Android (aktifkan *USB Debugging* di HP) dan klik tombol **Run (`▶`)**, atau klik **Build $\to$ Build Bundle(s) / APK(s) $\to$ Build APK(s)** untuk membuat file installer `.apk`.

---

## 5. Setup Layanan Cloud: EMQX Broker & Google Drive OAuth2

Karena repositori ini publik dan bebas dari password rahasia, Anda wajib menyiapkan 2 layanan cloud gratis ini sebelum sistem bisa mengirim data online:

1. **EMQX Cloud Console (Broker MQTT):**
   - Daftar/login di **[https://cloud-intl.emqx.com/](https://cloud-intl.emqx.com/)**.
   - Buat *Deployment* **EMQX Broker - Serverless** (region `Asia-Pacific`, gratis 1 GB/bulan).
   - Buka **Access Control $\to$ Authentication $\to$ + Add** untuk membuat `username` & `password` perangkat.
   - Salin **Address** (`xxxx.ala.asia-southeast1.emqxsl.com`), port `8883` / `8084`, dan `username`/`password` ke **`secrets.h`**, **`.env`**, dan **`.env.local`**.
   - *Tips:* Jika lama tidak dipakai, status EMQX Serverless berubah jadi `Stopped`. Cukup login ke console lalu tekan **Start / Resume** sampai **`Running`**.
2. **Google Cloud Console (Backup Google Drive):**
   - Daftar/login di **[https://console.cloud.google.com/](https://console.cloud.google.com/)**, buat *Project*, aktifkan **Google Drive API**.
   - Buat *OAuth Consent Screen* (External + masukkan email Anda ke **Test Users**) dan *OAuth Client ID* (Web application, Redirect URI: `http://localhost:5000/api/auth/google/callback`).
   - Masukkan `Client ID`, `Client Secret`, dan `Folder ID` Google Drive ke `Code/backend/.env`.
   - Saat backend menyala, buka **`http://localhost:5000/api/auth/google/login`** di browser dan login Google 1× untuk menyimpan token otomatis ke `Code/backend/data/gdrive_tokens.json`.

*(Panduan rinci per klik untuk kedua layanan ini juga tercatat di [`BLUEPRINT.md` Sub-bab 6.6](./BLUEPRINT.md#66-tutorial-setup-emqx-cloud-console--oauth2-google-drive)).*

---

## 6. Checklist *Smoke Test* Mandiri

Sebelum membawa perangkat ke gardu atau melakukan demonstrasi, jalankan pengecekan 5 langkah ini berurutan:

- [ ] **1. Cek Port USB ESP32:** Buka *Device Manager* Windows $\to$ pastikan port `COM` muncul tanpa tanda seru kuning.
- [ ] **2. Cek Serial Monitor (`115200`):** Pastikan sensor I2C (`0x5A`, `0x5B`, `0x5C`, `0x68`) terbaca `READY` dan pesan `[WIFI-FALLBACK]` atau `MODEM 4G` berhasil publish ke topik `gapin/gardu/G01/telemetry`.
- [ ] **3. Cek Backend (`Port 5000`):** Buka browser ke `http://localhost:5000/api/health` $\to$ pastikan muncul status JSON sehat dan terminal backend mencetak log `💾 [MQTT -> DB]`.
- [ ] **4. Cek Web Dashboard (`Port 3000`):** Buka `http://localhost:3000` $\to$ pastikan indikator koneksi online dan angka suhu/tegangan bergerak sesuai data terbaru.
- [ ] **5. Cek Ekspor Laporan:** Buka menu **Laporan (`/laporan`)** $\to$ coba klik tombol ekspor **CSV** dan **PDF** untuk memastikan file terunduh rapi.

---

## 7. Glosarium, Kamus Error Umum (*FAQ*), & SOP Admin PLN

### 7.1 Glosarium Singkat Istilah Teknis
| Istilah | Arti Sederhana |
| :--- | :--- |
| **Baudrate (`115200` / `9600`)** | Kecepatan komunikasi kabel serial. Jika baudrate di kode dan Serial Monitor beda, tulisan akan keluar acak (`xxx...`). |
| **I2C Address (`0x5A`, `0x68`)** | Alamat unik tiap sensor yang berbagi 2 kabel data (`SDA`/`SCL`) yang sama. |
| **Modbus RTU (RS-485)** | Protokol komunikasi kabel industri 2-kawat (`A` dan `B`) untuk membaca angka listrik dari KWH Meter `FORT FCN300`. |
| **Broker MQTT** | "Kantor pos" di cloud (EMQX) yang menerima paket data dari ESP32 (`8883`) lalu meneruskannya ke Backend & Web Dashboard (`8084`). |
| **`localhost:3000` / `5000`** | Alamat web lokal yang hanya berjalan di dalam komputer Anda sendiri. |
| **`.env` / `secrets.h`** | File penyimpan kata sandi/kunci rahasia lokal yang sengaja disembunyikan dari GitHub agar tidak dicuri orang lain. |

### 7.2 Kamus Error Umum & Solusinya
| Pesan Error / Gejala | Penyebab Umum | Cara Mengatasi |
| :--- | :--- | :--- |
| `PermissionError: Access is denied` pada `COM3` | Ada 2 tab Serial Monitor atau Arduino IDE yang masih memakai port `COM3` | Tutup semua tab Serial Monitor lain (`Ctrl+C`), cabut-colok USB ESP32, lalu Upload ulang. |
| Tulisan acak `` di Serial Monitor | Baudrate Serial Monitor masih default `9600`, padahal kode pakai `115200` | Pastikan `monitor_speed = 115200` ada di `platformio.ini`, lalu buka ulang Serial Monitor. |
| `npm` atau `git` *is not recognized* | Terminal dibuka sebelum instalasi Node.js / Git selesai | Tutup semua jendela VS Code & PowerShell, lalu buka ulang. |
| `[WIFI-FALLBACK] ❌ MQTT gagal (state=-2)` atau `-80` | Deployment di EMQX Cloud Serverless sedang **Stopped** (tertidur karena lama tidak dipakai) | Login ke `cloud-intl.emqx.com` $\to$ klik deployment `gapin-serverless` $\to$ tekan **Start / Resume**. |
| `Failed to fetch localhost:5000` di Web Dashboard | Terminal `Code/backend` belum dinyalakan, atau dashboard dibuka dari HP/laptop lain | Jalankan `npm start` di `Code/backend`, lalu refresh browser (`F5`) di `http://localhost:3000`. |
| Error `Gradle` / `Java version` di Android Studio | Versi JDK Gradle bukan Java 21 | Ubah ke **`Use JVM 21`** di *Settings $\to$ Build Tools $\to$ Gradle*. |
| Error `401 invalid_grant` saat backup Google Drive | Token OAuth2 Google Drive kedaluwarsa / dicabut | Buka `http://localhost:5000/api/auth/google/login` saat backend aktif dan login ulang. |

### 7.3 SOP Keamanan & Pemeliharaan Rutin Admin PLN
1. **Dilarang Keras** menghapus atau menonaktifkan baris `.gitignore` yang melindungi `secrets.h`, `.env`, `.env.local`, dan `gdrive_tokens.json` sebelum melakukan `git push`.
2. **Backup Database Lokal:** Salin secara berkala berkas `Code/backend/data/gapin_telemetry.db` ke folder cadangan atau gunakan tombol **Backup ke Google Drive** di Web Dashboard.
3. **Rotasi Password Berkala:** Jika ada pergantian personel tim IT/magang, ubah password user MQTT di **EMQX Cloud Console** dan perbarui pada `secrets.h`, `.env`, serta `.env.local`.
