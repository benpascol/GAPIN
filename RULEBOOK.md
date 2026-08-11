# 📜 RULEBOOK (The Constitution of GAPIN)

Buku ini adalah hukum tertinggi dan aturan main dalam pengembangan proyek **GAPIN (Firmware & Hardware)**. Siapapun yang menyentuh *codebase* ini diwajibkan untuk mematuhi 6 pilar utama di bawah ini tanpa kecuali.

---

## 🧭 Pilar 1: Filosofi Pengembangan (Core Philosophy)
1. **Safety First (Electrical & Code):** Sistem ini berhubungan dengan tegangan tinggi 220V/380V. Kode dan sirkuit (PCB) harus mengedepankan keamanan dan keandalan isolasi untuk mencegah ESP32 meledak atau tersengat arus balik.
2. **Pragmatism over Perfection:** Lebih baik fitur pembacaan Modbus stabil dan datanya valid di terminal (*shipped*), daripada mengejar efisiensi memori yang ekstrem tapi pembacaan sering *timeout* (Error 0xE2).
3. **Atomic Mindset:** Pecah fungsi pembacaan setiap register Modbus (Tegangan, Arus, Daya) agar mudah didebug.

---

## 📝 Pilar 2: Aturan Manajemen Versi (Git & Commits Rules)
1. **Gitflow Workflow:**
   - **DILARANG KERAS** melakukan commit langsung ke branch `main`. Branch `main` hanya berisi kode yang sudah *Production-Ready*.
   - Pembuatan fitur (seperti firmware, AI, atau revisi PCB) WAJIB dilakukan di branch tersendiri (misal: `feature/firmware-read`, `feature/pcb-routing`).
2. **Conventional Commits:** Gunakan standar industri untuk pesan commit:
   - `feat:` (Fitur baru)
   - `fix:` (Perbaikan bug)
   - `docs:` (Dokumentasi trinity dll)
   - `refactor:` (Penyusunan ulang kode)
   - `chore:` (Pembaruan config/library, dll)

---

## 💻 Pilar 3: Aturan Penulisan Kode (Coding Standards)
1. **Gaya Kode C++ (Firmware):**
   - Gunakan nama variabel yang jelas (`voltagePhaseR`, bukan `vR`).
   - Hindari penggunaan fungsi `delay()` yang bersifat *blocking* di *loop* utama jika sistem sudah kompleks (kedepannya wajib beralih ke pola `millis()`). Namun untuk pembacaan Modbus sekuensial, jeda `delay()` singkat (misal: 300ms) masih diizinkan agar antrean respon KWH meter tidak bertabrakan.
2. **Desain PCB (KiCad):**
   - Wajib menggunakan komponen *footprint* standar yang mudah dicari di pasaran lokal (JLCPCB/Tokopedia).
   - Wajib melakukan DRC (Design Rule Check) sebelum commit file `.kicad_pcb`.
3. **Web App (Next.js):**
   - Utamakan penggunaan *Functional Components* dan mematuhi arsitektur modern Next.js.
   - Pastikan desain antarmuka (*UI/UX*) ramah pengguna agar kerumitan data kelistrikan mudah dicerna oleh user awam.
4. **Machine Learning (AI):**
   - Wajib mendokumentasikan dataset, pipeline preprocessing, dan metrik akurasi (*Precision/Recall*) pada `WHITEBOARD.md` sebelum menaikkan model ke tahap *Production*.

---

## 🗂 Pilar 4: Aturan Dokumentasi (The Holy Trinity of Docs)
1. `README.md` = **Wajah Proyek.** Arsitektur, struktur proyek, dan standar operasi (SOP) keselamatan kelistrikan.
2. `WHITEBOARD.md` = **Dapur Kotor.** Rencana (*Grand Plan*), catatan ide pengembangan hardware/software (*Ideas log*), audit performa dan pencatatan *bug*.
3. `RULEBOOK.md` = **Kitab Hukum.** Dokumen ini. Aturan main.

---

## 🛡 Pilar 5: Aturan Integrasi & Keamanan
1. **Zero Hardcoding Credentials:** Dilarang keras menaruh SSID WiFi, Password, atau API Key secara langsung di dalam repositori. Semua secret konfigurasi IoT wajib ditaruh di file environment atau header eksternal yang di-*gitignore*.

---

## 🛠 Pilar 6: Standar Keandalan & Pemeliharaan
1. **Resiliensi Modbus:**
   - Modbus rentan terhadap *noise* elektromagnetik. Jika fungsi baca gagal (Error 0xE2), harus ada mekanisme perlindungan sebelum melaporkan data tersebut sebagai 0 (karena 0 bisa berarti mati listrik total, padahal hanya error komunikasi).
   - Pahami dan dokumentasikan *offset* register memory (Contoh: Pabrik Fort FCN3000 menulis `0x0044` untuk Tegangan Phase A, padahal aktualnya ada di `0x0042`). Penemuan "Typo Pabrik" semacam ini **WAJIB DIBERI KOMENTAR DI KODE** agar engineer berikutnya tidak kebingungan saat mencocokkan kode dengan buku manual.
