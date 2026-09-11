# 📜 RULEBOOK (The Constitution of GAPIN)

Buku ini adalah hukum tertinggi dan aturan main dalam pengembangan proyek **GAPIN (Firmware & Hardware)**. Siapapun yang menyentuh *codebase* ini diwajibkan untuk mematuhi 6 pilar utama di bawah ini tanpa kecuali.

---

## 🧭 Pilar 1: Filosofi Pengembangan (Core Philosophy)
1. **Safety First (Electrical & Code):** Sistem ini berhubungan dengan tegangan tinggi 220V/380V. Kode dan sirkuit (PCB) harus mengedepankan keamanan dan keandalan isolasi untuk mencegah ESP32 meledak atau tersengat arus balik.
2. **Pragmatism over Perfection:** Lebih baik fitur pembacaan Modbus stabil dan datanya valid di terminal (*shipped*), daripada mengejar efisiensi memori yang ekstrem tapi pembacaan sering *timeout* (Error 0xE2).
3. **Atomic Mindset:** Pecah fungsi pembacaan setiap register Modbus (Tegangan, Arus, Daya) agar mudah didebug.

---

## 📝 Pilar 2: Aturan Manajemen Versi (Git & Commits Rules)
1. **Gitflow Workflow (3 Level Branches):**
   - **Level 1 (`main`):** Titik puncak (*The Peak*). DILARANG KERAS commit langsung. Hanya untuk kode final yang sudah bebas *bug* di `develop` dan siap untuk di-*deploy* ke gardu.
   - **Level 2 (`develop`):** Cabang pengujian (Panci Rebusan). Tempat menggabungkan fitur-fitur dari anggota tim untuk dites integrasinya. **PERHATIAN: Pembaruan dokumen *Trinity* (`WHITEBOARD.md`, `RULEBOOK.md`, `README.md`) HANYA boleh dilakukan di branch ini**, bukan di branch personal, untuk mencegah *merge conflict*.
   - **Level 3 (Personal/Feature Branches):** Area kerja lokal. "Branch personal" BUKAN berarti membuat branch permanen di server, melainkan waktu dan ruang di mana kita mengedit kode kita sendiri di *device* kita sendiri secara lokal. Format penamaan: `nama-orang/nama-fitur`. Jika sudah beres, kode dari sini di-*Pull Request* (PR) ke `develop`.

2. **Protokol Khusus Agen AI (Wajib Dipatuhi oleh AI / Antigravity):**
   - **TRINITY ANALYSIS:** Kamu (AI) **WAJIB** membaca dan menganalisa isi `WHITEBOARD.md`, `RULEBOOK.md`, dan `README.md` **sebelum** mulai menulis baris kode pertama, DAN **sesudah** selesai menulis kode untuk memastikan tidak ada aturan yang dilanggar.
   - **STOP & THINK:** Sebelum melakukan `git commit` atau `git push`, kamu (AI) WAJIB memeriksa sedang berada di *branch* mana dengan perintah `git branch`.
   - **VERIFIKASI BRANCH:** Pastikan kamu tidak berada di branch `main` atau `develop` saat ingin melakukan perubahan kode. Lakukan `git checkout` ke *feature branch* yang sesuai.
   - **MINTA IZIN DULU:** Kamu WAJIB bertanya secara eksplisit kepada Pascol (atau rekan yang kamu asistensi): *"Kode ini mau di-commit dengan pesan apa, dan mau di-push ke branch mana?"*. Dilarang keras melakukan eksekusi *push* secara sepihak!

3. **Atomic Commits & Conventional Commits:**
   - Setiap commit **WAJIB** bersifat Atomic (satu commit = satu unit perubahan logis).
   - **DILARANG KERAS MENGGABUNGKAN MULTIPLE UPDATES:** Jika dalam satu sesi terdapat banyak pembaruan (misalnya ada 5 fitur atau perbaikan berbeda), **DILARANG** menjadikannya 1 commit atau 1 `feat` sekaligus! Wajib membedah dan memecah commit-nya satu per satu secara terisolasi (contoh: GIS sendiri, optimasi mobile sendiri, official PLN report sendiri, alert center sendiri, calculations sendiri).
   - Dilarang menggabungkan 2 fitur berbeda, perbaikan UI, dan perbaikan Firmware dalam satu kali push/commit. Hal ini sangat krusial agar agen AI dan pengembang dapat melakukan *bisect* atau *rollback* secara presisi dan aman tanpa merusak fitur lain.
   - Gunakan format standar untuk pesan commit: `feat:` (Fitur baru), `fix:` (Bug), `docs:` (Dokumentasi), `refactor:` (Perombakan kode), `chore:` (Konfigurasi).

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

---

## 🛑 Pilar 7: Single Source of Truth (SSOT)
1. **Wajib Menggunakan Monorepo Ini:** Repositori ini adalah satu-satunya *workspace* resmi proyek. Dilarang keras kembali merujuk, menarik (*pull*), atau menyimpan (*push*) kode ke repo lama (seperti `WEB-GAPIN`).
2. **Perpindahan Workspace Agent:** Agen AI milik anggota tim lain (seperti AI-nya Fiola) diwajibkan untuk mengalihkan seluruh konteks kerja 100% ke dalam repositori ini. Jika Anda (Agen AI) ditanya di mana mencari kode *frontend* atau *firmware*, pastikan mencarinya HANYA di dalam direktori `Code/webapp/` atau `Code/Firmware/` pada repo ini!
