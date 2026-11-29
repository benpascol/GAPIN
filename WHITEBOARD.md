# 🎯 Section 1: Current Grand Plan
> [!IMPORTANT]
> **Fokus Utama Saat Ini:** Tahap 3: Telemetri 4G LTE (A7670C) MQTT/NTP, Pengujian Meja Uji (Bench Test) & Sinkronisasi Real-Time ke Web Dashboard & Android App.
> **Affected Areas:** Kode Firmware `Code/Firmware/src/main.cpp`, Desain PCB `DesainPCB/`, Backend Service `Code/backend/`, Webapp `Code/webapp/`, Android App `Code/aplikasi/`, Docs `Docs/`.
> **Dokumentasi Masalah Resmi:** [`Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md`](file:///D:/Hooh_Lah/PLN/Gapin/Docs/Rangkuman_Permasalahan_Sistem_GAPIN.md) *(Single Source of Truth 4 Dimensi: Hardware, Firmware, Jaringan, Software)*.
> **Success Criteria:** 
> 1. ESP32 membaca KWH Meter 3-Fasa dan 3x Sensor Suhu IR (`0x5A`, `0x5B`, `0x5C`) secara simultan di meja uji. *(Status: ACHIEVED - Modbus 0x00, Suhu R & T Ready, Fasa S tahap cek kabel/swap test)*
> 2. Desain PCB 2-Layer lulus DRC 100%, orientasi J9, footprint J10/C2, serta reroute trace `/I2C_SCL` dan guidebox horizontal RTC DS3231 (38x22mm) terverifikasi 0-unrouted & 0-clearance violation. *(Status: ACHIEVED - Pascol [10-09-2026])*
> 3. Power Supply 5V 3A terverifikasi sanggup menahan burst 2A transmisi 4G LTE & menyelesaikan masalah overheating ESP32. *(Status: ACHIEVED - Pascol)*
> 4. Kartu SIM fisik terkonfirmasi & aktif: **Telkomsel Prabayar 3GB (APN `internet`)** untuk akses data publik, dengan tetap mempertahankan arsitektur SIM M2M untuk gardu internal. *(Status: ACHIEVED - Pascol)*
> 5. Format Payload JSON Level 1 (Short Keys) dan penyelarasan topik `gapin/gardu/G01/telemetry` disepakati bersama. *(Status: ACHIEVED)*
> 6. Tampilan Webapp & Android App mengadopsi **Official Bright PLN Corporate Theme** serta modul Ingestion MQTT WebSocket terpasang. *(Status: ACHIEVED)*
> 7. End-to-End Live Ingestion 4G: Mengalirkan data sensor riil ESP32 via modem A7670C langsung ke broker EMQX publik & terverifikasi live di MQTTX Client. *(Status: ACHIEVED - Pascol)*
> 8. Backend Data Engine & Ingestion Ready: REST API Server Express (Port 5000), Dual-Database (PostgreSQL & SQLite), background MQTT Collector, dan dependensi terinstal (npm install 325 packages). *(Status: ACHIEVED - Alfiola & Pascol)*
> 9. Full-Stack Local Execution Verified: Backend Express (Port 5000) dan Webapp Next.js (Port 3000) berhasil berjalan simultan, live dashboard terhubung ke EMQX WSS Cloud (`MQTT CLOUD: ONLINE`). *(Status: ACHIEVED - Pascol [11-09-2026])*
> 10. Paket Manufaktur PCB Siap Cetak: Berkas Gerber & Drill Excellon terkompresi ZIP (`DesainPCB/Gerber_GAPIN_Production_Ready.zip` - 59 KB), dimensi $114.5 \times 92.5\text{ mm}$, lulus DRC KiCad 10 100% (0 unrouted, 0 short circuit), siap order pabrik JLCPCB/PCBWay. *(Status: ACHIEVED - Pascol [12-09-2026])*
> 11. Enterprise WebApp GAPIN Suite & Mobile Optimization: Penambahan K3 Alert Center Drawer, Peta GIS Sebaran Gardu (OpenStreetMap & Leaflet), Ekspor Laporan Resmi PLN (PDF & CSV), Tab Kalkulasi Ilmiah NEMA & IEEE C57.91, serta perataan responsivitas mobile tanpa viewport bloat. *(Status: ACHIEVED - Pascol [12-09-2026])*
> 12. Arsitektur Left Sidebar & Multi-Page Next.js App Router: Sukses merombak dashboard monolitik menjadi arsitektur multi-page modular dengan Left Sidebar responsif (Desktop w-64 + Mobile slide drawer), koneksi MQTT persisten tanpa jeda (`TelemetryContext`), serta 5 rute dedicated: `/` (Overview), `/kalkulasi` (NEMA & IEEE Aging + Simulator What-If), `/peta-gis` (Fullscreen OpenStreetMap 10 Gardu UP3 Mojokerto + Rute Google Maps Yantek), `/hardware` (Indosat Cisco Jasper M2M Panel, Sensor Health Matrix & Downlink Remote), `/laporan` (Digital Shift Logbook & Analisis Beban WBP vs LWBP), dan `/alert` (Pusat Anomali K3 & Berita Acara PDF). Lulus build Next.js 16 (0 error, prerendered clean). *(Status: ACHIEVED - Pascol [14-09-2026])*
> 13. Restorasi Tema Korporat PLN & Rebrand Telkomsel SIMPATI: Mengembalikan 100% Bright PLN Corporate Light Theme (putih bersih, biru PLN, aksen kuning petir) di seluruh halaman modular, meniadakan warning remote Google Fonts Geist (beralih ke native system font stack), merebrand seluruh telemetri seluler ke Telkomsel SIMPATI IoT (APN `telkomsel`), dan menyematkan tombol interaktif "Backup ke Google Drive" (TopNavbar & Halaman Laporan) yang terhubung ke backend Express Port 5000. *(Status: ACHIEVED - Pascol [15-09-2026])*
> 14. Persistensi Logbook Shift Digital & Sirene Audio K3 Web Audio API: Menambahkan persistensi data offline `localStorage` pada formulir buku jurnal shift operator (`/laporan`), status auto-save realtime dengan indikator visual, tombol reset ke format standar, serta sirene bahaya K3 sintetik native (Web Audio API dual-tone industrial siren 880Hz/660Hz untuk alarm kritikal & chime ganda 523Hz/659Hz untuk peringatan) dengan tombol kontrol mute di TopNavbar dan halaman `/alert`. Lulus uji Next.js build 100% tanpa error. *(Status: ACHIEVED - Pascol [16-09-2026])*
> 15. Backup Telemetri Google Drive & Penanganan Token Kedaluwarsa: Mengimplementasikan modul ekspor snapshot data time-series SQLite ke berkas JSON dan mengunggahnya langsung ke folder Google Drive resmi PLN (`1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW`) via Google Drive API v3 (`gdriveSync.js`). Menambahkan deteksi dan penanganan aman untuk masa kedaluwarsa refresh token (`invalid_grant`), sehingga sistem merespons status HTTP 401 dan menyediakan link otorisasi ulang tanpa menyebabkan server crash. *(Status: ACHIEVED - Pascol [16-09-2026])*
> 16. Integrasi Penuh Backend Ingestion & Riwayat Database ke WebApp: Berhasil menyelaraskan parser payload JSON ESP32 di `mqttCollector.js` (pemetaan `ts_t` suhu fasa S, `amb` suhu ruang, kalkulasi unbalance NEMA otomatis, dan skor kesehatan), menghubungkan `TelemetryContext.tsx` di WebApp untuk menarik riwayat nyata time-series dari `/api/telemetry/history` database SQLite, serta memvalidasi alur *end-to-end* menggunakan simulator MQTT (`Code/Firmware/simulator.js`) dengan verifikasi pencatatan 9 record telemetri live di database. *(Status: ACHIEVED - Pascol [16-09-2026])*
> 17. Grid 2x2 Desktop Overview & Penjumlahan Vektoral Arus Netral (Kirchhoff): Mengoptimalkan tata letak kartu Overview (`/`) pada desktop menjadi grid 2x2 harmonis (Baris 1: Tegangan F-N & Arus Beban 3-Fasa; Baris 2: Suhu Kabel IR & Total Daya/Kualitas Listrik), mempertahankan susunan vertikal 1-kolom di mobile, serta menambahkan perhitungan analitik Penjumlahan Vektoral Arus Netral $I_N = \sqrt{I_R^2 + I_S^2 + I_T^2 - (I_R I_S + I_S I_T + I_T I_R)}$ sebagai komparator kapasitas kawat netral (KHA LVTC 50mm² = 150A) karena KWH meter Fort FCN3000 tidak memiliki CT netral. *(Status: ACHIEVED - Pascol [17-09-2026])*
> 20. Audit Hardware RS-485 DI/RO & Netlist PCB KiCad: Verifikasi menyeluruh memastikan jalur sinyal 100% tepat dan sinkron dengan standar industri transceiver. DI (Driver Input) terhubung ke `RS485_TX` (GPIO 17 ESP32), dan RO (Receiver Output) terhubung ke `RS485_RX` (GPIO 16 ESP32). PCB yang telah diproduksi terkonfirmasi aman tanpa ada jalur yang tertukar. *(Status: ACHIEVED - Pascol & Agent [21-09-2026])*
> 21. Perhitungan Bandwidth & Kuota EMQX Cloud Serverless: Klarifikasi spesifikasi 1.000 Sessions (kapasitas simultan) dan audit batas kuota gratis 1 GB/bulan. Kalkulasi matematis menunjukkan interval 10 detik hanya memakan ~178 MB/bulan (17.8% kuota gratis), sehingga sistem aman berjalan nonstop 24/7 tanpa risiko penagihan. *(Status: ACHIEVED - Pascol & Agent [21-09-2026])*
> 22. Dokumen Roadmap Induk 4 Pilar (`Docs/ANALISIS_DAN_ROADMAP_PENGEMBANGAN_SISTEM.md`): Merilis peta jalan strategis untuk mengeliminasi kebingungan pengembangan lanjutan: Pilar 1 (Firmware Self-Healing & Adaptive Telemetry), Pilar 2 (Pelaporan & Rekonsiliasi Excel .xlsx Trafo vs Billman), Pilar 3 (Infrastruktur Backend Mandiri Tanpa Laptop), dan Pilar 4 (Integrasi Data Riil Android App). *(Status: ACHIEVED - Pascol & Agent [21-09-2026])*
> 23. Firmware ESP32 Pilar 1 (Self-Healing 4-Layer, Adaptive Telemetri Delta-Trigger, & Pelacak Kuota SIM Card NVS): Berhasil mengimplementasikan firmware mandiri yang kokoh di `Code/Firmware/src/main.cpp`. Menggunakan interval normal 10 detik dengan bypass instan (0 delay) jika terjadi lonjakan parameter ($\Delta V \ge 10\text{V}$, $\Delta T \ge 2^\circ\text{C}$, atau perubahan status K3). Dilengkapi 4 lapis self-healing watchdog (NETOPEN guard, MQTT reset stack, hard power cycle modem via PWK GPIO 12 setelah 2 menit idle, dan Hardware Task WDT 60s). Menyertakan pelacak akumulasi kuota seluler yang tersimpan aman di NVS ESP32 (`Preferences.h`) sehingga data sisa kuota (MB & %) tidak hilang saat reboot, serta memperbarui watchdog liveness WebApp menjadi 30 detik. Lulus uji kompilasi PlatformIO 100% SUCCESS tanpa error. *(Status: ACHIEVED - Pascol & Agent [23-09-2026])*
> 24. **Hardening Keamanan, PCB DRC 0 Error, Gerber Terbaru, & Master Blueprint (`BLUEPRINT.md`):** Mengekstrak kredensial MQTT dari `main.cpp` (`include/secrets.h`) dan `TelemetryContext.tsx` (`.env.local`), meng-untrack `gdrive_tokens.json` dari Git, memperbaiki DRC clearance `J5 Pin 19` hingga **0 DRC Errors** dan me-regenerate `Gerber_GAPIN_Production_Ready.zip`, menambahkan `esp_task_wdt_reset()` + filter serial loopback di `main.cpp`, serta merilis [`BLUEPRINT.md`](./BLUEPRINT.md) sebagai panduan ontologi lengkap untuk tim penerus PLN. *(Status: ACHIEVED - Pascol & Agent [26-11-2026])*

### 🚀 Immediate Action Plan (Roadmap 4 Pilar Terstruktur):

#### 🔹 PILAR 1: Firmware ESP32 Self-Healing & Adaptive Telemetry (`main.cpp`) — [SELESAI ✅]
1. [x] **Interval Default 10 Detik & Event-Trigger:** Polling Modbus & IR tiap 1s, evaluasi delta-trigger ($\Delta T \ge 2^\circ\text{C}$, $\Delta V \ge 10\text{V}$, status K3), dan periodik 10s.
2. [x] **Pelacak Kuota SIM Card (Byte Counter & NVS ESP32):** Pelacakan data terkirim (`totalTxBytes`), kalkulasi sisa kuota MB & %, dan persistensi aman di NVS via `Preferences.h`.
3. [x] **4-Layer Self-Healing Watchdog:**
   - Layer 1: Auto-check `AT+NETOPEN?` sebelum publish.
   - Layer 2: Reset MQTT Stack (`AT+CMQTTSTOP` $\to$ `AT+CMQTTSTART`) setelah 3x gagal.
   - Layer 3: Hard Power Cycle Modem via GPIO 12 (PWK) setelah 2 menit internet terputus.
   - Layer 4: Hardware Watchdog Timer (WDT) ESP32 (timeout 60 detik).
4. [x] **Kompilasi PlatformIO:** Verifikasi build `firmware.bin` sukses (RAM 7.0%, Flash 25.9%).
5. [x] **WebWatchdog Liveness:** Penyesuaian threshold WebApp dari 15s ke 30s.

#### 🔹 PILAR 2: Fitur Pelaporan `/laporan` & Rekonsiliasi Excel (.xlsx) Resmi PLN — [NEXT]
6. [ ] **Ekspor Excel Multi-Sheet (.xlsx):**
   - Sheet 1: Rekonsiliasi Neraca Energi Trafo Gardu vs Data Billman ULP (Perhitungan Susut/Losses kWh dan deteksi anomali).
   - Sheet 2: Rekapitulasi Beban Shift WBP (17:00-22:00) vs LWBP (22:00-17:00).
   - Sheet 3: Jurnal Logbook Operator Shift Digital.
   - Sheet 4: Raw Time-Series Data Telemetri.

#### 🔹 PILAR 3: Infrastruktur Backend & Hosting Mandiri (Lepas Ketergantungan Laptop)
4. [ ] Persiapan Dockerfile / deployment script untuk Cloud VPS / Server PLN lokal.

#### 🔹 PILAR 4: Integrasi & UI Polish Mobile App Android (`Code/aplikasi`)
5. [ ] Sambungkan ViewModel ke real MQTT client / backend API & perataan tema Bright PLN Corporate.

---

# 💡 Section 2: Ideas to Discuss
*Log ide abadi. Jangan pernah menghapus ide di section ini. Gunakan sebagai arsip evolusi pemikiran tim.*

### [Status: SELESAI / TERTETAPKAN] Arsitektur Kontrol Daya Fisik & Keputusan Tanpa Perombakan PCB (No PCB Re-Fabrication)
- **Tanggal & Inisiator:** `[17-09-2026]` - Pascol & Agent
- **Konteks & Latar Belakang:**
  - Adanya diskusi teknis mengenai kebutuhan teknisi saat pemeliharaan di lapangan: apakah perlu menambahkan tombol push button di luar panel gardu untuk toggle/restart modul tanpa membuka pintu panel, dan apakah perlu memasang lampu indikator status power modul agar teknisi langsung tahu alat sedang menyala.
  - Pertimbangan apakah perlu merevisi skematik dan mencetak ulang PCB (re-fabrication) yang sudah terlanjur diproduksi.
- **Keputusan Rekayasa & Standar PLN Distribusi:**
  1. **Pertahankan PCB Manufaktur Saat Ini (No Re-Fabrication):**
     - Desain PCB 2-layer v1 yang telah diproduksi sudah 100% lulus DRC KiCad (0 unrouted, 0 short circuit, 0 clearance error).
     - Jalur daya 5V 3A telah dilapisi kapasitor peredam ripple (Elco C1 100µF & Mylar C2 100nF), terminal screw block kokoh untuk PSU, I2C, RS-485, dan modul A7670C sudah terpasang rapi.
     - Mencetak ulang PCB hanya untuk menambahkan push button/LED akan membuang waktu lead-time pabrik, menambah biaya, dan justru menurunkan kehandalan industri sistem telemetri.
  2. **Larangan Push Button Eksternal di Pintu Luar Panel Gardu (Outdoor Distribution Standard):**
     - Box panel gardu distribusi outdoor wajib mematuhi standar proteksi ingress minimal **IP54 / IP65** (kedap air hujan lebat, hembusan debu jalanan, dan kelembapan ekstrem).
     - Menembus pintu panel untuk memasang tombol push button biasa berisiko tinggi memicu kebocoran air (*water ingress*) yang dapat mengalir ke peralatan tegangan rendah (TR), memicu korosi cepat, serta membuka celah vandalisme atau penekanan tidak sengaja oleh pihak luar yang bisa mematikan telemetri gardu.
  3. **Solusi Standar Operasional Distribusi PLN (Standard Field Practice):**
     - **Power Toggle / Isolator:** Memasang **Mini MCB 1-Phasa 2A / 4A (DIN-Rail)** di dalam panel distribusi sebagai saklar pemutus catu daya utama ke power supply 5V 3A. Ini adalah standar baku PLN untuk keamanan isolasi saat teknisi melakukan perawatan (*maintenance*).
     - **Indikator Visual Luar (Door Pilot Lamp):** Memasang **Lampu Tanda (Pilot Lamp) LED Industri 22mm (Standar IP65)** pada pintu panel yang disambungkan ke output daya internal (atau jalur sebelum/sesudah MCB proteksi). Lampu ini menyala terang dari luar panel sehingga teknisi atau petugas patroli dapat langsung memverifikasi status power tanpa harus membuka gembok panel.
     - **Restart / Reboot Node Tanpa Sentuh Fisik:** Mengoptimalkan fitur **MQTT Downlink Remote Control** (`gapin/gardu/G01/cmd` -> `{"action":"reboot"}`) langsung dari Web Dashboard `/hardware`. Teknisi cukup menekan tombol di HP/laptop untuk restart ESP32 tanpa membuka panel atau menekan tombol fisik EN/Reset.
  4. **Pembersihan Fitur Sirine (Horn/Buzzer Removal):**
     - Prototipe gardu pintar GAPIN didesain tanpa sirine/klakson fisik (tidak ada horn outdoor untuk menghindari polusi suara lingkungan pemukiman gardu).
     - Fitur sirine audio di web dashboard dan kontrol reset sirine dihapus secara menyeluruh agar sistem bersih, terfokus, dan tidak membingungkan operator.

### [Status: BACKLOG RESMI] Roadmap Penyempurnaan Sistem Telemetri GAPIN (Fase Lanjutan)
- **Tanggal & Inisiator:** `[17-09-2026]` - Pascol & Agent
- **Daftar Fitur Masa Depan (Post-MVP & Deployment Lapangan):**
  1. **Pembacaan Register Power Factor ($\cos \varphi$) Riil dari KWH Meter Fort FCN3000:** Mengganti estimasi konstanta 0.96 dengan register Modbus Cos Phi aktual agar perhitungan daya semu (kVA) dan daya reaktif (kVAR) 100% presisi.
  2. **Pembacaan Register Energi Aktif Kumulatif Total ($kWh$):** Mengintegrasikan register total kWh impor/ekspor gardu untuk pemantauan losses energi dan akurasi neraca energi gardu distribusi.
  3. **Penyimpanan Lokal Offline (*Store and Forward Buffer*):** Memanfaatkan flash memory internal ESP32 (SPIFFS / LittleFS) untuk mencatat telemetri saat sinyal 4G Telkomsel hilang sementara waktu, dan otomatis mem-flush data ke broker EMQX begitu koneksi pulih.
  4. **Kalibrasi Dinamis CT Ratio di Lapangan:** Mendukung pengali rasio CT primer (misal 200/5A atau 400/5A) yang dapat disetel langsung dari Web UI Dashboard tanpa perlu compile ulang firmware.

### [Status: SELESAI] Perbaikan Responsivitas & Tabrakan Tombol Navbar Mobile (1 Atomic Commit)
- **Tanggal & Inisiator:** `[17-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 1 ATOMIC COMMIT MERGED KE DEVELOP]**
  - **Commit `045df64` (Mobile Navbar Overflow Fix):** Mengatasi tabrakan dan *horizontal overflow* pada `TopNavbar.tsx` di resolusi layar sempit (viewport HP $\le 360\text{px}$):
    - Mengonversi tombol Backup GDrive menjadi mode ikon ringkas pada layar kecil (`hidden sm:inline` untuk label teks) sehingga menghemat lebar lebih dari 80px.
    - Menyingkat tampilan nama gardu pada tombol *dropdown* di mobile menjadi kode unit (misal `MJK-001` alih-alih `Gardu Distribusi MJK-001`).
    - Menyematkan `shrink-0` pada tombol navigasi Hamburger (`Menu`) dan kontrol utama agar tidak tertindih atau terdorong ke luar layar.
    - Menyelaraskan padding dan jarak antar tombol (`px-2.5 sm:px-4`, `gap-1 sm:gap-2`) sehingga seluruh tombol muat proporsional tanpa *overflow*. Lulus uji build Next.js 16.3 bersih.

### [Status: SELESAI] Grid 2x2 Desktop Overview & Penjumlahan Vektoral Netral (1 Atomic Commit)
- **Tanggal & Inisiator:** `[17-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 1 ATOMIC COMMIT MERGED KE DEVELOP]**
  - **Commit `e8ffdc9` (2x2 Grid & Neutral Vector):** Merombak tata letak kartu Overview (`/`) menjadi komponen `OverviewGridCards.tsx` dengan grid 2x2 responsif di desktop (`md:grid-cols-2 gap-5`):
    - **Baris 1 Kiri:** Card Tegangan (F-N) dengan indikator regulasi SPLN 220V ±10% dan deviasi VUR.
    - **Baris 1 Kanan:** Card Arus Beban 3-Fasa dengan perhitungan Penjumlahan Vektoral Arus Netral ($I_N = \sqrt{I_R^2 + I_S^2 + I_T^2 - (I_R I_S + I_S I_T + I_T I_R)}$), perbandingan terhadap KHA Kawat Netral LVTC 50mm² (150A), status AMAN/WASPADA/KRITIS, serta drawer popover rumus Kirchhoff untuk komparasi KWH meter Fort FCN3000 (tanpa CT netral).
    - **Baris 2 Kiri:** Card Suhu Kabel (IR MLX90614) 3-fasa dan ruang panel dengan diagnostik delta suhu hotspot ($\Delta T_{max}$) dan batas K3 PLN.
    - **Baris 2 Kanan:** Card Total Daya Aktif, Estimasi Daya Semu kVA terhadap rating trafo, Power Factor, Frekuensi 50Hz, serta progress bar CUR & Indeks Anomali ML.
  - Memutakhirkan `src/lib/electricalFormulas.ts` dengan fungsi `calculateNeutralVector` dan menyinkronkannya ke halaman kalkulasi teknik `/kalkulasi`. Kompilasi Next.js 16.3 lulus 100% tanpa error (`prerendered static clean`).

### [Status: SELESAI] Integrasi Penuh Backend MQTT Ingestion & Riwayat Database ke WebApp (1 Atomic Commit)
- **Tanggal & Inisiator:** `[16-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 1 ATOMIC COMMIT MERGED KE DEVELOP]**
  - **Commit `6075aca` (Real Ingestion Loop):** Menyelaraskan parsing JSON payload pendek ESP32 di `Code/backend/mqttCollector.js` lengkap dengan rumus NEMA unbalance rate otomatis dan logging detail. Menambahkan fungsi `mapDbRowToSnapshot` di `Code/webapp/src/lib/mqttMapper.ts` dan menghubungkan `TelemetryContext.tsx` untuk mengambil data riil dari endpoint `/api/telemetry/history` database SQLite. Diuji menggunakan `Code/Firmware/simulator.js` dan terbukti mencatat 9 paket telemetri live secara berurutan ke database.

### [Status: SELESAI] Backup Telemetri ke Google Drive & Penanganan Token OAuth2 (1 Atomic Commit)
- **Tanggal & Inisiator:** `[16-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 1 ATOMIC COMMIT MERGED KE DEVELOP]**
  - **Commit `d22f303` (Google Drive Upload & Token Handling):** Menambahkan fungsi `uploadBackupToDrive` berbasis `drive.files.create` dengan stream `Readable` di `Code/backend/gdriveSync.js`, memperbarui endpoint `POST /api/gdrive/sync` di `server.js` untuk mengunggah snapshot riwayat telemetri gardu ke Google Drive, serta menambahkan penanganan anggun terhadap token expired (`invalid_grant`) dengan status 401 dan link re-auth.

### [Status: SELESAI] Persistensi Logbook Shift Digital & Sirene Bahaya Audio K3 Web Audio API (2 Atomic Commits)
- **Tanggal & Inisiator:** `[16-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 2 ATOMIC COMMITS MERGED KE DEVELOP]**
  - **Commit `1acfdf0` (Persistensi Shift Logbook):** Mengintegrasikan `localStorage` pada `Code/webapp/src/app/laporan/page.tsx` dengan key unik per gardu (`gapin_shift_logbook_${garduId}`), auto-save realtime saat operator mengetik dengan badge "Tersimpan", dan tombol "Reset Format Default".
  - **Commit `a307890` (Sirene Audio Sintetik K3 Web Audio API):** Mengimplementasikan generator audio berbasis native browser Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`) 100% offline tanpa file MP3 eksternal pada `TelemetryContext.tsx`. Menyediakan sirene bahaya darurat dua nada (880Hz & 660Hz) untuk alert kritikal serta double chime (523Hz & 659Hz) untuk warning. Menyematkan tombol toggle mute audio alarm di `TopNavbar.tsx` dan tombol "Tes Sirene" di `Code/webapp/src/app/alert/page.tsx`. Lulus kompilasi `next build` 100% tanpa error.

### [Status: SELESAI] Restorasi Tema Terang PLN, Resolusi Warning Google Fonts, Rebrand Telkomsel SIMPATI & Tombol Google Drive (3 Atomic Commits)
- **Tanggal & Inisiator:** `[15-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 3 ATOMIC COMMITS MERGED KE DEVELOP]**
  - **Commit `e65c684` (Restorasi Tema Korporat PLN & Font):** Membersihkan kelas `dark` dan background gelap dari layout, mengembalikan estetika resmi PLN (putih, biru PLN `#003865` via `#004f87` to `#0070b8`, aksen kuning emas `#FDC800`), dan meniadakan spam warning network Google Fonts Geist dengan migrasi ke system font stack.
  - **Commit `a8a7b0b` (Rebranding Seluler Telkomsel SIMPATI):** Mengalihkan seluruh referensi M2M lawas menjadi Telkomsel SIMPATI IoT (APN `telkomsel`) pada `Sidebar.tsx`, `hardware/page.tsx`, `NodeTab.tsx`, dan `TelemetryContext.tsx`.
  - **Commit `55b75a6` (Tombol Backup Google Drive Interaktif):** Menambahkan tombol `Backup GDrive` pada `TopNavbar.tsx` dan `laporan/page.tsx` dengan feedback spinner dan toast alert, terintegrasi ke backend Express OAuth2. Seluruh rute Next.js 16 lulus tes HTTP 200 OK.

### [Status: SELESAI] Arsitektur Left Sidebar & Multi-Page App Router dengan Modul Hardware M2M, Laporan Shift & K3 Alert Center (7 Atomic Commits)
- **Tanggal & Inisiator:** `[14-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 7 ATOMIC COMMITS PUSHED KE DEVELOP]**
  - **Commit `7642954` (Global Context & Layout):** Membuat `TelemetryContext.tsx` (singleton MQTT client EMQX Cloud, telemetry buffer history, gardu selector), `Sidebar.tsx` (responsif desktop `w-64` + mobile slide-over drawer), dan `TopNavbar.tsx` (header 56px dengan hamburger toggle, pemilih gardu, dan indikator live stream).
  - **Commit `a1240f2` (Halaman /kalkulasi):** Modul kalkulasi teknis terdedikasi berbasis NEMA MG-1 Unbalance Rate, IEEE C57.91 Arrhenius Thermal Aging, rugi daya netral ($P_{loss} = I_N^2 \cdot R_N$) dalam Rupiah/bulan, dilengkapi **Simulator What-If Interaktif** (slider beban fasa & suhu).
  - **Commit `eb2a8bf` (Halaman /peta-gis):** GIS interaktif layar penuh OpenStreetMap menampilkan 10 Gardu Distribusi se-UP3 Mojokerto lengkap dengan pin indikator beban dinamis, direktori pencarian & filter ULP, dan tombol **Rute Google Maps Petugas Yantek**.
  - **Commit `cf30da7` (Halaman /hardware - Opsi 3):** Panel diagnostik M2M Indosat Cisco Jasper (sinyal CSQ 28/31, kuota 1.84/2.00 GB, APN privat `iot.indosat.com`), matriks kesehatan bus Modbus RS-485 PZEM 3-fasa, sensor optik MLX90614, RTC DS3231, dan remote downlink command (restart node, sync RTC, telemetry interval).
  - **Commit `752c21a` (Halaman /laporan - Opsi 4):** Buku Jurnal Digital Operator Shift (catatan inspeksi/manuver), rekapitulasi pembebanan jam WBP (17:00-22:00) vs LWBP (22:00-17:00), serta tombol unduh Laporan Resmi PDF & CSV.
  - **Commit `608db5f` (Halaman /alert - Opsi 5):** Pusat Peringatan Dini K3L, logbook audit anomali dengan filter keparahan/status, formulir investigasi teknisi, dan generator **Berita Acara Gangguan K3 PLN (PDF)** yang siap ditandatangani.
  - **Commit `d66d8f3` (Streamline Dashboard /):** Perampingan halaman utama `src/app/page.tsx` menjadi ringan dan fokus pada monitoring operasional realtime (Thermal Cards, 3-Phase Cards, Telemetry Charts, dan Single-Line Diagram Lineage).

### [Status: SELESAI] Paket Manufaktur PCB Siap Cetak (.zip) & Upgrade Enterprise WebApp GAPIN (Atomic Commits)
- **Tanggal & Inisiator:** `[12-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 6 ATOMIC COMMITS PUSHED KE DEVELOP]**
  - **Commit `bbcfb61` (PCB Production Package):** Menghasilkan paket Gerber & Drill Excellon lengkap (`Gerber_GAPIN_Production_Ready.zip` - 59 KB) dari KiCad 10. Dimensi $114.5 \times 92.5\text{ mm}$, DRC 100% lulus (0 Unconnected, 0 Short Circuit).
  - **Commit `bf38f58` (Alert Center Drawer):** Membuat slide-over drawer K3 PLN (`AlertCenterDrawer.tsx`) dengan klasifikasi bahaya bertingkat (`CRITICAL`, `WARNING`, `INFO`), pemantauan overheat ($>60^\circ\text{C}$), toleransi tegangan SPLN ($198 - 242\text{V}$), dan respon Acknowledge.
  - **Commit `f6e1a86` (Peta GIS Sebaran Gardu):** Modal interaktif OpenStreetMap & Leaflet (`GarduMapModal.tsx`) dengan pinpoint gardu utama Mojokerto Kota (`-7.4722, 112.4385`), icon petir PLN pulse animation, live popup metrics, dan proteksi client-side dynamic import bebas error SSR.
  - **Commit `700fe6c` (Ekspor Laporan Resmi PLN):** Modul `reportGenerator.ts` untuk cetak PDF resmi ber-kop PT PLN (Persero) UP3 Mojokerto (tabel metadata, ringkasan snapshot KPI, tabel log 24 shift, tanda tangan dispatcher) dan ekspor data tabular CSV riwayat.
  - **Commit `150013d` (Kalkulasi & Rumus Teknik Elektro):** Transformasi tab AI/ML menjadi modul ilmiah deterministik (`electricalFormulas.ts` & `MLTab.tsx`) berbasis NEMA MG-1 (VUR & CUR), IEEE C57.91-2011 (Arrhenius thermal aging trafo & estimasi sisa usia), dan susut teknis arus netral ($I_N$) dalam Rupiah/bulan (TDL PLN Rp 1.444,70/kWh).
  - **Commit `d460e3a` (Mobile Responsiveness & Integration):** Merestrukturisasi `HeaderPanel.tsx` menjadi 2 baris ringkas dengan horizontal scrollable pill bar, navigasi tab swipeable, grid 5 kartu proporsional (`xl:grid-cols-5`), dan margin grafik Recharts tanpa clipping.

### [Status: SELESAI] Full-Stack Local Execution & Web Dashboard Live Launch
- **Tanggal & Inisiator:** `[11-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / FULL-STACK VERIFIED]**
  - **Peluncuran Backend (Port 5000):** Menjalankan `server.js`, menghubungkan SQLite database `gapin_telemetry.db`, mengaktifkan background worker `mqttCollector.js`, dan menambahkan halaman landing page informatif pada rute `/`.
  - **Resolusi Dependensi WebApp:** Memperbaiki build error `Can't resolve 'mqtt'` dengan mengeksekusi `npm install` di `Code/webapp/` (40 packages ditambahkan) dan memvalidasi kompilasi via `npm run build` (Next.js 16 + Turbopack lulus 100% tanpa error TypeScript).
  - **Peluncuran WebApp Dashboard (Port 3000):** Dashboard resmi PLN berhasil berjalan di `http://localhost:3000` dengan badge `MQTT CLOUD: ONLINE 🌐` aktif terhubung ke `wss://broker.emqx.io:8084/mqtt`.
  - **Optimasi Hook MQTT:** Mengoptimalkan `useMqttTelemetry.ts` (`connectTimeout: 15000`, `reconnectPeriod: 5000`, `client.end(true)`) untuk meniadakan peringatan `connack timeout` akibat React 19 StrictMode remounting.

### [Status: SELESAI] Rerouting PCB KiCad: Perbaikan Unrouted Net I2C SCL & Format Horizontal RTC DS3231
- **Tanggal & Inisiator:** `[10-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / 100% DRC PASS]**
  - **Penyelesaian Unrouted Net `/I2C_SCL`:** Menyambungkan kembali trace I2C SCL yang terputus antara Sensor IR (J1, J7, J8) dan header RTC DS3231 (J4) melalui layer `F.Cu` dan `B.Cu` dengan via stitching tanpa merusak integritas Ground Plane.
  - **Format Horizontal RTC DS3231:** Menyesuaikan ukuran guidebox silkscreen `F.SilkS` menjadi horizontal ($38.0\text{ mm} \times 22.0\text{ mm}$) pada koordinat ($X: 165 \to 203\text{ mm}$, $Y: 108.5 \to 130.5\text{ mm}$) sesuai bentuk fisik modul DS3231.
  - **Hasil DRC KiCad:** 0 Unconnected Items, 0 Clearance Violations, 0 Short Circuits, 0 Parity Errors. Commit `d930e57` & `3a1a0d1` telah di-push ke branch `develop`.

### [Status: SELESAI] Backend Service, Dual Database Engine (PostgreSQL/SQLite) & Google Drive Backup Sync
- **Tanggal & Inisiator:** `[09-09-2026]` - Alfiola
- **Hasil & Keputusan:** **[SELESAI / CODE MERGED]**
  - **Arsitektur Service:** Menambahkan folder `Code/backend/` berbasis Node.js Express (Port 5000).
  - **Dual Database Engine (`db.js`):** Mendukung **PostgreSQL** untuk lingkungan produksi / Mini PC PLN (otomatis membuat tabel `gardu_telemetry` dengan indexing waktu), serta fallback **SQLite** (`gapin_telemetry.db`) untuk kemudahan development lokal.
  - **MQTT Collector (`mqttCollector.js`):** Background worker yang otomatis subscribe ke `broker.emqx.io:1883` topik `gapin/gardu/+/telemetry`, mem-parse short-keys dari ESP32 (`vr`, `vs`, `vt`, `ir`, `is`, `it`, `tr`, `ts_t`, `tt`, `p`), dan menyimpannya langsung ke database.
  - **Google Drive Backup OAuth2 (`gdriveSync.js`):** Fitur sinkronisasi & backup periodik telemetri gardu ke Google Drive PLN, dilengkapi endpoint otentikasi OAuth2 dan indikator status pada UI webapp (`HeaderPanel.tsx`).

### [Status: SELESAI] Resolusi Konektivitas 4G: Migrasi Telkomsel Publik 3GB & Penyelesaian Thermal PSU 5V 3A
- **Tanggal & Inisiator:** `[09-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / HARDWARE VERIFIED]**
  - **Aktivasi SIM Telkomsel:** Mengganti SIM Card ke Telkomsel Prabayar 3GB (0823-2099-5143). Registrasi NIK/KK via HP, APN diset ke `"internet"`. Sukses membuka socket data (`AT+NETOPEN`) dan DNS lookup.
  - **Penyelesaian Masalah Panas (Thermal Overload):** Menemukan bahwa powering ESP32 via USB laptop memicu arus 1-2A mengalir melalui dioda USB onboard (suhu ambient sensor melonjak ke $50.45^\circ\text{C}$ dan memicu modem undervoltage reset `*ATREADY: 1`).
  - **Migrasi PSU SMPS 5V 3A:** Mengalihkan asupan daya utama langsung ke terminal PSU 5V 3A dengan penyaring Elco C1 (100uF) & Mylar C2 (100nF). Suhu sensor turun drastis ke $26.39^\circ\text{C}$ (dingin normal) dan sinyal seluler melesat ke level maksimal **CSQ 31/31 (-51 dBm)**.
  - **Verifikasi MQTT Cloud:** Payload telemetri riil ESP32 berhasil terkirim setiap 5 detik ke `broker.emqx.io:1883` dan terverifikasi live di MQTTX Web Client.

### [Status: SELESAI] Audit DRC & Finalisasi Routing PCB KiCad 8.0
- **Tanggal & Inisiator:** `[08-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / FABRICATION READY]**
  - Memperbaiki orientasi Terminal Block `J9` (Modem) agar lubang baut menghadap ke tepi luar board.
  - Menyelesaikan desinkronisasi footprint `Converter` menjadi `J10` (Bus Converter).
  - Memverifikasi footprint Kapasitor C2 (Mylar / Keramik THT pitch 5.08mm).
  - Lolos DRC KiCad 8.0 tanpa error dan rendering 3D board terkonfirmasi presisi.

### [Status: SELESAI] Redesain UI Webapp & Android ke Official Bright PLN Corporate Theme
- **Tanggal & Inisiator:** `[04-09-2026]` - Tim Frontend & Pascol
- **Hasil & Keputusan:** **[SELESAI / MERGED KE DEVELOP]**
  - Merombak total tampilan gelap awal ke **Official Bright PLN Corporate Theme** (Dominan Putih Bersih, Biru PLN `#005999`, Kuning Petir `#FFD100`, dan Merah Indikator `#E52320`).
  - Menyelaraskan komponen UI (Kartu Fasa R-S-T, Matriks Termal Busbar, Grafik Real-Time Recharts).

### [Status: SELESAI] Penanganan Dual-Transport: Meja Uji (Bench Test) vs Gardu Lapangan
- **Tanggal & Inisiator:** `[05-09-2026]` - Tim Teknis GAPIN
- **Hasil & Keputusan:** **[SELESAI]**
  - Meja Uji / Staging: Menggunakan kartu Telkomsel Publik 3GB langsung ke broker MQTT EMQX publik untuk kemudahan demonstrasi tanpa bergantung Wi-Fi bridge.
  - Lapangan / Gardu PLN: Menyiapkan opsi Mini PC sebagai local subscriber di jaringan PLN untuk mematuhi regulasi Zero Open Port.

### [Status: TERINTEGRASI DI WEBAPP] Desain Fitur Network & Connectivity Health Card
- **Tanggal & Inisiator:** `[02-09-2026]` - Tim Frontend & Pascol
- **Hasil & Keputusan:** **[TERINTEGRASI DI WEBAPP]**
  - Menampilkan metrik konektivitas 4G LTE: CSQ (0-31), Estimasi dBm, Status Socket PDP, Indikator MQTT Broker, dan Status Backup Google Drive.

### [Status: SELESAI] Spesifikasi Catu Daya & Power Budget (5V 3A)
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / TERTETAPKAN]**
  - Penggunaan adaptor SMPS 5V 3A (15W) terbukti wajib untuk menopang beban transmisi radio 4G modem A7670C tanpa membebani regulator ESP32.

### [Status: SELESAI] Optimasi Payload JSON & Strategi Transmisi
- **Tanggal & Inisiator:** `[01-09-2026]` - Pascol & Tim
- **Hasil & Keputusan:** **[SELESAI / TERTETAPKAN]**
  - Format Payload: JSON Level 1 (Short Keys) berukuran $\approx 160\text{ Byte}$ per transmisi (`id, ts, vr, vs, vt, ir, is, it, tr, ts_t, tt, amb, p, f, csq, st`).
  - Strategi Transmisi: Interval telemetri 5 detik dengan QoS 1.

### [Status: SELESAI] Multi-Drop I2C Addressing untuk 3x Sensor Suhu IR (MLX90614)
- **Tanggal & Inisiator:** `[28-08-2026]` - Pascol & Agent
- **Hasil & Keputusan:** **[SELESAI / HARDWARE VERIFIED]**
  - Mengubah alamat internal sensor IR via register SMBus: Fasa R (`0x5A`), Fasa S (`0x5B`), Fasa T (`0x5C`).

---

# 🩻 Section 3: Audit Plan (The Ruthless Audit)

### 🟢 The Good (Hardware, Firmware, Web & Mobile)
- `[12-09-2026]` **Paket Manufaktur PCB Siap Kirim Pabrik (`bbcfb61`):** File `DesainPCB/Gerber_GAPIN_Production_Ready.zip` (59 KB) ter-generate via KiCad 10 CLI, lulus DRC 100% (0 Unconnected, 0 Short Circuit), dimensi $114.5 \times 92.5\text{ mm}$, lengkap 2-layer Gerber + Drill Excellon.
- `[12-09-2026]` **Pusat Peringatan & K3 PLN Berjalan (`bf38f58`):** Slide-over drawer K3 (`AlertCenterDrawer.tsx`) aktif memantau kondisi kritis: overheat terminal kabel ($>60^\circ\text{C}$), batas tegangan SPLN ($198 - 242\text{V}$), dan unbalance ($>3\%$) dengan tombol interaktif Acknowledge.
- `[12-09-2026]` **Peta GIS Sebaran Gardu Aktif (`f6e1a86`):** Modal peta Leaflet & OpenStreetMap (`GarduMapModal.tsx`) terpasang dengan pinpoint Mojokerto Kota (`-7.4722, 112.4385`), icon petir PLN berdenyut, live popup metrics, dan aman dari error SSR Next.js.
- `[12-09-2026]` **Ekspor Laporan Resmi PLN UP3 Mojokerto (`700fe6c`):** Modul `reportGenerator.ts` siap mengunduh PDF ber-kop resmi PLN UP3 Mojokerto (tabel KPI, tabel 24 log shift, kolom tanda tangan dispatcher & NIP) dan ekspor tabular CSV.
- `[12-09-2026]` **Kalkulasi Teknik Deterministik NEMA & IEEE C57.91 (`150013d`):** Menggantikan model dummy AI dengan perhitungan ilmiah nyata: NEMA Unbalance (VUR & CUR), IEEE C57.91 Transformer Thermal Aging ($F_{AA}$ Arrhenius) & estimasi sisa usia trafo, serta rugi teknis arus netral ($I_N$) dalam Rupiah/bulan (TDL PLN Rp 1.444,70/kWh).
- `[12-09-2026]` **Optimasi Responsivitas Mobile Bebas Bloat (`d460e3a`):** Mengompresi header 10+ baris menjadi 2 baris ringkas dengan *horizontal scrollable pills*, navigasi tab swipeable di layar sentuh, dan perataan grid 5 kartu metrik proporsional.
- `[11-09-2026]` **Full-Stack Software Pipeline Live & Verified (Pascol):** Backend server (Port 5000) dan WebApp Dashboard (Port 3000) berjalan mulus secara simultan. Database SQLite mencatat telemetri dan UI webapp aktif menampilkan status `MQTT CLOUD: ONLINE 🌐`.
- `[11-09-2026]` **Webapp Dependencies & Build Clean:** `npm install` di `Code/webapp` tuntas (40 paket), kompilasi `npm run build` lulus 100% (Next.js 16 + Turbopack, 0 TypeScript error).
- `[10-09-2026]` **PCB 100% Routed & DRC Clean (Pascol):** File `DesainPCB.kicad_pcb` lolos DRC 100% (0 unrouted items, 0 clearance errors) dengan format horizontal modul RTC DS3231 ($38.0 \times 22.0\text{ mm}$) dan GND plane terjaga utuh.
- `[10-09-2026]` **Backend Dependencies Installed:** `npm install` di `Code/backend` selesai sukses (325 packages terinstal, siap `node server.js`).
- `[09-09-2026]` **Backend & Dual Database Engine Ready (Alfiola):** Layanan backend Node.js (`Code/backend`) siap dengan dual-engine PostgreSQL & SQLite plus MQTT background ingestion.
- `[09-09-2026]` **Google Drive Cloud Sync Integrated (Alfiola):** Webapp dan backend telah terintegrasi dengan Google Drive API OAuth2 untuk pencadangan data otomatis.
- `[09-09-2026]` **Live 4G LTE Ingestion Verified (Pascol):** Modem A7670C berhasil mem-publish payload telemetri real-time via 4G Telkomsel langsung ke `broker.emqx.io:1883` tanpa Wi-Fi bridge (terkonfirmasi via MQTTX Client).
- `[09-09-2026]` **Overheating & Brownout Resolved via PSU 5V 3A (Pascol):** Tegangan stabil, sinyal CSQ mencapai rekor 31/31 (-51 dBm), suhu sensor turun dari 50.45°C ke 26.39°C.
- `[05-09-2026]` **Modern Official PLN Theme:** Webapp dan Android App telah mengadopsi tema resmi korporat PLN (Putih, Biru PLN `#005999`, Kuning, Merah) dengan UI bersih dan responsif.
- `[05-09-2026]` **Live Ingestion Hook Ready:** Webapp memiliki modul `useMqttTelemetry.ts` dan `mqttMapper.ts` yang siap menangkap dan memetakan paket JSON ESP32 ke grafik real-time.
- `[04-09-2026]` **Hardware Subsystem Operational:** ESP32 sukses membaca KWH Meter Fort FCN3000 (Modbus return `0x00`), 2x Sensor Suhu IR Busbar (0x5A & 0x5C), dan RTC DS3231.
- `[04-09-2026]` **Cellular Clock Sync:** Jam internal ESP32 berhasil tersinkronisasi otomatis dengan waktu BTS seluler via AT-Command `AT+CCLK`.

### 🟡 The Bad (Keterbatasan & PR yang Perlu Dibenahi)
- `[11-09-2026]` **Deteksi Sensor Fasa S (0x5B):** Sensor Suhu Fasa S belum merespons ACK pada pemindaian I2C di meja kerja (perlu eksekusi *Swap Test* dengan lubang Sensor T atau pengecekan ulang alamat EEPROM sensor apakah masih default `0x5A`).
- `[11-09-2026]` **Simulasi Beban Meja Uji KWH Meter:** Pengujian Modbus di meja kerja saat ini membaca `0.00V` dan `0.00A` karena terminal baut $U_a/U_n$ KWH meter belum diberi tegangan AC 220V dari stopkontak PLN.
- `[10-09-2026]` **Kredensial Google Drive OAuth2 Belum Dikonfigurasi:** File `.env` di backend belum memiliki `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`, sehingga tombol "Hubungkan GDrive PLN" pada UI masih berstatus belum terotentikasi.

### 🔴 The Ugly (Potensi Bottleneck & Resiko Sistem)
- `[31-08-2026]` **High Voltage Safety:** Pengkabelan port tegangan tinggi ($U_a, U_b, U_c, U_n$) pada KWH meter wajib selalu mengutamakan SOP isolasi dan pengaman sekring (*fuse*) sebelum ditancapkan ke sumber listrik 220V/380V gardu hidup.

---

# 📋 Issue & Solution Log

| Level | Date Logged | Masalah (Issue) | Solusi yang Diambil / Rencana Solusi | Status | Date Resolved |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 🔴 | `11-08-2026` | Error `0xE2` (Timeout) berturut-turut pada Serial Terminal | Memperbesar waktu jeda `delay()` antar fungsi pembacaan menjadi 300ms, dan 2000ms pada loop utama agar KWH Meter punya napas merespon. | `DONE` | `11-08-2026` |
| 🔴 | `11-08-2026` | Alamat `0x0044` menghasilkan nilai 0.0 Volt meski hardware menyala normal | Meluncurkan *Memory Scanner Mode*. Menemukan data aktual berada di `0x0042` akibat *typo* pabrik pada manual. Mengoreksi *pointer* di seluruh kode utama. | `DONE` | `11-08-2026` |
| 🟢 | `12-08-2026` | Webapp Spaghetti Code: Seluruh logika UI (823 baris) menumpuk di `page.tsx` | Memecah UI menjadi komponen terpisah di `src/components/` (Header, Phase, Thermal, Charts, Node, ML). | `DONE` | `12-08-2026` |
| 🟢 | `26-08-2026` | Garis batas potong PCB luar terdaftar di layer `F.SilkS` bukan `Edge.Cuts` | Mengubah layer kotak luar $114.5 \times 87\text{ mm}$ ke `Edge.Cuts` dengan margin simetris 4.5mm di 4 lubang baut M3. | `DONE` | `26-08-2026` |
| 🟢 | `28-08-2026` | Ketiadaan aplikasi mobile smartphone untuk teknisi gardu lapangan | Mengembangkan aplikasi Android native Kotlin Jetpack Compose (MVVM) di `Code/aplikasi/`. | `DONE` | `28-08-2026` |
| 🔴 | `28-08-2026` | Tabrakan alamat I2C pada 3x Sensor MLX90614 (semua beralamat default `0x5A`) | Membuat skrip pengubah alamat EEPROM SMBus register `0x2E` (PEC CRC-8) menjadi `0x5A` (R), `0x5B` (S), `0x5C` (T). | `DONE` | `28-08-2026` |
| 🟡 | `01-09-2026` | Potensi pemotongan bit CRC UART pada switching pin DE/RE MAX485 | Menambahkan instruksi `Serial2.flush()` sebelum pin `DE/RE` ditarik ke `LOW`. | `DONE` | `31-08-2026` |
| 🟢 | `01-09-2026` | Inefisiensi polling 8x query terpisah pada Modbus | Mengganti menjadi Multi-Register Block Read (6 register tegangan & 6 register arus). | `DONE` | `31-08-2026` |
| 🟡 | `01-09-2026` | Ketiadaan antarmuka USSD pada kartu M2M korporat untuk cek kuota | Menggunakan *Software Byte Counter* berbasis NVS Flash (`Preferences.h`) pada ESP32 serta integrasi API Cisco Jasper. | `DONE` | `01-09-2026` |
| 🟢 | `03-09-2026` | **JSON Schema Mismatch:** Perbedaan nama key antara payload ESP32 (`vr, tr, csq`) dan UI (`voltagePhaseR`) | Membuat fungsi *Payload Deserializer Adapter* di Webapp (`lib/mqttMapper.ts`). | `DONE` | `03-09-2026` |
| 🟢 | `03-09-2026` | **MQTT Ingestion Broker (Software Pipeline):** Penyiapan broker staging untuk pengujian webapp | Menyiapkan broker MQTT EMQX Staging (`wss://broker.emqx.io:8084/mqtt`), hook `useMqttTelemetry.ts`, dan simulator Node.js `simulator.js`. | `DONE` | `03-09-2026` |
| 🟢 | `03-09-2026` | **UI Header Clipping:** Tampilan header webapp agak terpotong pada viewport sedang | Merestrukturisasi `HeaderPanel.tsx` menjadi 2 baris rapi dengan label sinyal 4G LTE & sisa kuota M2M yang tegas. | `DONE` | `03-09-2026` |
| 🟢 | `04-09-2026` | **Redesain UI Bright Corporate Theme:** Tampilan awal gelap kurang selaras dengan standar korporat | Merombak Webapp dan Android App ke Official Bright PLN Corporate Theme (Putih, Biru PLN, Kuning, Merah) & menambahkan Gardu Selector `G01`. | `DONE` | `04-09-2026` |
| 🟡 | `04-09-2026` | **Penyelarasan Topik & ID Payload ESP32:** Topik awal firmware berbeda dengan hook webapp | Menyelaraskan topik MQTT firmware menjadi `gapin/gardu/G01/telemetry` dan ID menjadi `G01` agar terpetakan otomatis ke webapp. | `DONE` | `04-09-2026` |
| 🟡 | `05-09-2026` | **Syntax PING pada Modem SIMCom A7670C:** `AT+PING` menghasilkan `ERROR` pada chipset ASR | Menggunakan syntax resmi `AT+CPING="8.8.8.8",1,4,32,1000` dan mengaktifkan live stream serial response. | `DONE` | `05-09-2026` |
| 🟢 | `05-09-2026` | **Corporate APN Firewall M2M (Hardware Field Block):** Kartu M2M 0814 menolak APN publik `internet` (`+CGEV: NW PDN DEACT 1`) | Migrasi ke kartu Telkomsel Prabayar 3GB (APN `internet`). Modem berhasil buka socket data & publish MQTT real-time langsung ke broker publik. *(Pascol)* | `DONE` | `09-09-2026` |
| 🟢 | `08-09-2026` | **Desinkronisasi Footprint & Orientasi Terminal PCB KiCad:** Terminal J9 terbalik & referensi J10 bergeser | Memperbaiki orientasi terminal J9 menghadap keluar board, merestrukturisasi footprint J10 Bus Converter, dan verifikasi C2. Lolos DRC 100%. *(Pascol)* | `DONE` | `08-09-2026` |
| 🟢 | `09-09-2026` | **Overheating ESP32 & Modem Brownout Reset:** Powering via USB laptop drop saat radio 4G transmit (suhu ambient sensor $50.4^\circ\text{C}$) | Mengalihkan jalur daya utama ke Power Supply SMPS 5V 3A. Suhu turun ke $26.4^\circ\text{C}$ (adem) dan sinyal CSQ naik ke level puncak 31/31 (-51 dBm). *(Pascol)* | `DONE` | `09-09-2026` |
| 🟢 | `09-09-2026` | **Ketiadaan Backend Service & Database Persistence:** Data MQTT hanya mengalir di broker tanpa tersimpan secara permanen | Mengembangkan Backend Service Express (Port 5000), Dual Database Engine (PostgreSQL & SQLite), dan background MQTT Collector di `Code/backend/`. *(Alfiola)* | `DONE` | `09-09-2026` |
| 🟢 | `09-09-2026` | **Ketiadaan Cloud Backup Telemetri Gardu:** Risiko kehilangan data historis jika server offline | Mengintegrasikan modul Google Drive Sync via OAuth2 di backend & UI indicator badge pada `HeaderPanel.tsx`. *(Alfiola)* | `DONE` | `09-09-2026` |
| 🟢 | `10-09-2026` | **1 Unrouted Net I2C SCL pada PCB KiCad:** Jalur `/I2C_SCL` terputus antara J1, J7, J8, dan J4 pasca revisi pergeseran posisi | Menghubungkan ulang trace via F.Cu & B.Cu dengan via stitching; DRC KiCad mencatat 0 unrouted item & 0 error. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Orientasi & Dimensi Silkscreen RTC DS3231:** Guidebox awal vertikal tidak sesuai kebutuhan modul fisik yang dipasang rebah/horizontal | Mengubah kotak guidebox `F.SilkS` menjadi ukuran presisi $38.0 \times 22.0\text{ mm}$ ($X: 165 \to 203$, $Y: 108.5 \to 130.5$). *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Instalasi Dependensi Backend Service:** Folder `Code/backend/` belum memiliki `node_modules` | Menjalankan `npm install` di folder `Code/backend/` (325 packages berhasil terpasang). *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Module not found 'mqtt' pada WebApp:** Dependensi `mqtt` belum terpasang di `Code/webapp/node_modules` | Menjalankan `npm install` di `Code/webapp/` (40 paket) dan verifikasi sukses via `npm run build`. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Ketiadaan Landing Page Root pada Backend Port 5000:** Browser menampilkan `Cannot GET /` saat membuka `localhost:5000` | Menambahkan endpoint `app.get('/')` dengan UI kartu status server dan direktori endpoint REST API. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `10-09-2026` | **Warning connack timeout pada useMqttTelemetry.ts:** StrictMode React 19 me-mount dua kali saat boot | Menaikkan timeout koneksi ke 15 detik dan force-close `client.end(true)` saat unmount. *(Pascol)* | `DONE` | `10-09-2026` |
| 🟢 | `12-09-2026` | **Ketiadaan Arsip Produksi Fisik PCB:** File KiCad siap namun belum ada berkas ZIP Gerber/Drill untuk order pabrik | Mengekspor berkas Gerber & Drill Excellon ke `DesainPCB/Gerber_GAPIN_Production_Ready.zip` (59 KB, DRC 100% Pass). *(Pascol)* | `DONE` | `12-09-2026` |
| 🟢 | `12-09-2026` | **Ketiadaan Modul Peringatan K3 Terpusat di WebApp:** Anomali hanya terlihat lokal di kartu masing-masing | Membuat slide-over drawer `AlertCenterDrawer.tsx` dengan klasifikasi CRITICAL/WARNING/INFO dan fitur Acknowledge. *(Pascol)* | `DONE` | `12-09-2026` |
| 🟢 | `12-09-2026` | **Ketiadaan Pemetaan Spasial Gardu Distribusi:** Lokasi gardu hanya teks biasa tanpa konteks geografis | Mengintegrasikan modal peta Leaflet & OpenStreetMap (`GarduMapModal.tsx`) dengan pinpoint PLN berdenyut di Mojokerto Kota. *(Pascol)* | `DONE` | `12-09-2026` |
| 🟢 | `12-09-2026` | **Ketiadaan Fitur Ekspor Laporan Resmi Shift:** Petugas piket belum bisa mencetak laporan rekapitulasi shift | Membuat modul `reportGenerator.ts` untuk ekspor PDF ber-kop resmi PT PLN UP3 Mojokerto dan ekspor data tabular CSV. *(Pascol)* | `DONE` | `12-09-2026` |
| 🟢 | `12-09-2026` | **Tab AI/ML Masih Visualisasi Dummy:** Menampilkan angka statis Isolation Forest yang tidak berguna bagi teknisi | Mengganti dengan kalkulasi ilmiah deterministik (`electricalFormulas.ts`): NEMA Unbalance, IEEE C57.91 Aging, & Susut Arus Netral (Rp/bulan). *(Pascol)* | `DONE` | `12-09-2026` |
| 🟢 | `12-09-2026` | **Viewport Bloat & Layout Clipping pada Mode Mobile:** Header menumpuk >10 baris dan angka grafik terpotong | Merestrukturisasi HeaderPanel dengan horizontal pill tray, tab swipeable, grid 5 kartu seimbang, dan penyesuaian margin Recharts. *(Pascol)* | `DONE` | `12-09-2026` |
| 🟢 | `17-09-2026` | **Arsitektur Daya Fisik & Larangan Push Button Luar:** Usulan tombol switch luar panel berisiko kebocoran IP65 & vandalisme | Mempertahankan PCB v1 (No Re-fab), standarisasi Mini MCB 2A DIN-rail internal + Pilot Lamp 22mm IP65 di pintu panel, serta Remote Reboot via MQTT. *(Pascol & Agent)* | `DONE` | `17-09-2026` |
| 🟢 | `17-09-2026` | **Pembersihan Fitur Sirine Audio (Horn Removal):** Fitur sirine webapp membingungkan karena tidak ada klakson fisik di hardware | Menghapus kontrol audio sirene di TopNavbar, tombol Tes Sirene di Alert Page, dan tombol Reset Sirine di Hardware Page. *(Pascol & Agent)* | `DONE` | `17-09-2026` |
