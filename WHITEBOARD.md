# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 1: Validasi Komunikasi Modbus RTU ESP32 ↔ KWH Meter.
> **Affected Areas:** Kode `src/main.cpp`, Wiring Hardware (MAX485).
> **Success Criteria:** ESP32 dapat membaca data Tegangan dari memory register secara stabil tanpa rentetan error timeout `0xE2`, dan datanya cocok (233V) dengan layar fisik KWH Meter. *(Status: ACHIEVED)*

> [!WARNING]
> **ATURAN PEMBARUAN WHITEBOARD:** Dokumen ini HANYA BOLEH diedit dan di-*commit* di dalam branch `develop`. DILARANG KERAS mengedit dokumen ini di *Personal/Feature Branch* untuk menghindari *Merge Conflict*. Jika ada ide atau *log* bug baru, pindah (*checkout*) ke `develop`, tuliskan di sini, *commit*, lalu kembali ke branch kerjamu.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip sejarah pemikiran tim.*

### [Status: DITERIMA] Bug Fix: Memory Scanner Mode untuk Melawan Typo Pabrik
- **Tanggal & Inisiator:** `[11-08-2026]` - RaspAgent & Pascol
- **Ide:** KWH Meter terus menerus memberikan nilai `0x0` untuk Voltage Phase A pada alamat `0x0044` (meskipun wiring sudah benar). Dicurigai manual pabrik salah. Dibuatkan algoritma *Scanner Mode* yang membaca 16 block (0x0040 - 0x004F) sekaligus untuk mencari angka 233.1V.
- **Diskusi:**
  - *Scanner* menemukan angka 233.1V (Hex: `0x23 0x866E`) berada tepat di `0x0042`. Pabrik pembuat KWH meter (Cina) melakukan *typo* fatal dan menggeser seluruh tabel manual sebesar 2 register ke bawah.
- **Keputusan:** **[DITERIMA]** Kode *production* direvisi menggunakan alamat aslinya (Tegangan A: `0x0042`, Arus A: `0x0056`). Wajib diberi komentar pengingat di source code.

### [Status: DISKUSI] Ekspansi Pembacaan Parameter (Phase S, Phase T, Daya, Energi)
- **Ide:** Saat ini kita baru membaca Phase R. KWH Meter menyimpan seluruh data lengkap (Tegangan S/T, Arus S/T, Total KWh). Firmware perlu diekspansi untuk menarik seluruh metrik.
- **Diskusi:** Perlu dipastikan jeda (delay) antar pembacaan tiap parameter tidak membuat *request collision*. Jeda antar pemanggilan `readHoldingRegisters` mungkin butuh 300ms.

### [Status: TERINTEGRASI] Pembuatan Dashboard Web App (Next.js)
- **Ide:** Data dari KWH Meter saat ini hanya tampil di terminal VSCode. Kedepannya akan dibangun **Web Dashboard berbasis Next.js** agar operator/user dapat memantau grafik kelistrikan secara *real-time*, interaktif, dan modern tanpa harus mengerti layar *console*.
- **Diskusi:** Repositori webapp (karya fiolajokhanan) telah berhasil diintegrasikan ke dalam monorepo di folder `Code/webapp`. UI sangat detail (memuat metrik 3-fasa, Anomaly Score, Json Kanonik), namun kodenya masih membutuhkan pembersihan arsitektur (refactoring) dan koneksi ke data nyata.

### [Status: DISKUSI] Integrasi Machine Learning untuk Insight Otomatis
- **Ide:** Data tegangan dan arus yang terkumpul seiring berjalannya waktu akan membentuk *Big Data*. Akan diimplementasikan **Machine Learning** untuk mempelajari pola data kelistrikan tersebut (misal: mendeteksi anomali mesin, prediksi beban puncak pemakaian).
- **Diskusi:** Tujuannya agar user awam tidak perlu pusing membaca deretan angka, melainkan langsung mendapat "kesimpulan cerdas" dan notifikasi peringatan dari AI.

### [Status: DISKUSI] Desain PCB Khusus (ESP32 + MAX485)
- **Ide:** Rangkaian Modbus + ESP32 di papan *breadboard* rentan kendor kabelnya, apalagi jika ditempatkan di gardu bertegangan. Harus segera dibuat skematik KiCad untuk dicetak sebagai PCB permanen.

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)
*Log evaluasi abadi. Tuliskan kesalahan dan kerentanan tanpa ampun demi kualitas sistem.*

### 🟢 The Good
- `[11-08-2026]` Komunikasi hardware menggunakan *baudrate* 9600 dan bit N81 telah tersambung sempurna dan stabil.
- `[11-08-2026]` **Webapp (Next.js):** Desain UI Dashboard sangat modern, cantik, dan komprehensif. Menampilkan format JSON Kanonik standar PLN, grafik time-series, dan metrik machine learning (Prophet/XGBoost).

### 🟡 The Bad
- `[11-08-2026]` **Manual Typo:** Buku petunjuk pabrik Fort FCN3000 Halaman 25 mengandung kesalahan di peta register Modbus. (Terselesaikan via Memory Scanner).
- `[11-08-2026]` **Timeout E2:** Modul MAX485 rentan gagal membalas (`0xE2`) jika di-polling terlalu brutal (dibawah 300ms).
- `[11-08-2026]` **Webapp Mock Data:** Dashboard webapp belum terkoneksi ke database/MQTT manapun. Data yang tampil 100% merupakan *dummy data* yang di-generate menggunakan `setInterval` di sisi frontend.

### 🔴 The Ugly
- `[11-08-2026]` Pengkabelan port Ua dan Un diuji langsung ke jalur PLN hidup (220V) menggunakan *jumper* darurat tanpa sekring (Fuse) pengaman, sangat rawan kecelakaan. Ke depannya wajib di-desain sistem proteksi.
- `[11-08-2026]` **Webapp Spaghetti Code:** Seluruh logika UI (823 baris), simulasi data, dan *state management* ditumpuk dalam satu file raksasa `src/app/page.tsx`. Arsitektur komponen ini wajib dipecah (*refactor*) sebelum fitur baru ditambahkan agar tidak sulit dikelola (*unmaintainable*).

---

# 📋 Issue & Solution Log

| Level | Date Logged | Masalah (Issue) | Solusi yang Diambil / Rencana Solusi | Status | Date Resolved |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 🔴 | `11-08-2026` | Error `0xE2` (Timeout) berturut-turut pada Serial Terminal | Memperbesar waktu jeda `delay()` antar fungsi pembacaan menjadi 300ms, dan 2000ms pada loop utama agar KWH Meter punya napas merespon. | `DONE` | `11-08-2026` |
| 🔴 | `11-08-2026` | Alamat `0x0044` menghasilkan nilai 0.0 Volt meski hardware menyala normal | Meluncurkan *Memory Scanner Mode*. Menemukan data aktual berada di `0x0042` akibat *typo* pabrik pada manual. Mengoreksi *pointer* di seluruh kode utama. | `DONE` | `11-08-2026` |
| 🔴 | `11-08-2026` | Wiring awal Ua dan Un sama sekali tidak diberi tegangan (sensor KWH membaca ruang kosong) | Mengubah skema wiring: jumper port tegangan ke terminal sumber daya utama. | `DONE` | `11-08-2026` |
