ONTOLOGI SISTEMPENGUKURAN ENERGI GARDUBERBASIS IoT

Fondasi Konseptual untuk Perencanaan Anggaran, Arsitektur Teknis, PostgreSQL, dan Integrasi Machine Learning

Project Machine Learning AnalyzeDraft Konseptual Awal — Versi 0.14 Agustus 2026

Status Dokumen

Dokumen ini merupakan ontologi awal untuk menyamakan istilah, batas sistem, relasi antarentitas, dan kebutuhan informasi. Nilai anggaran, spesifikasi final, register Modbus, rasio CT, rancangan panel, serta metode komunikasi produksi masih harus ditetapkan melalui survei dan dokumen teknis resmi.

Kendali Dokumen

Atribut

Nilai

Judul

Ontologi Sistem Pengukuran Energi Gardu Berbasis IoT

Versi

0.1 — Draft Konseptual Awal

Tanggal

4 Agustus 2026

Status

Bahan perencanaan, penganggaran, dan penyusunan spesifikasi

Lingkup awal

Pengukuran gardu tiga fasa menggunakan CT, meter FORT FCN300-3E4Y berkomunikasi RS485, ESP32, modem, server penerima, PostgreSQL, dashboard, dan analitik/ML

Belum termasuk

Detail wiring final, register map resmi, perhitungan anggaran, sertifikasi, desain panel konstruksi, dan prosedur K3 final

Riwayat Revisi

Versi

Tanggal

Perubahan

Status

0.1

4 Agustus 2026

Penyusunan ontologi awal, kelas entitas, relasi, status, kualitas data, implikasi anggaran, dan roadmap.

Draft

Cara Membaca Dokumen

Dokumen ini tidak dimulai dari merek perangkat atau tabel database, tetapi dari makna. Setiap istilah didefinisikan berdasarkan apa yang diwakilinya di dunia nyata, bagaimana ia berbeda dari istilah yang tampak serupa, dan hubungan apa yang sah dengan entitas lain. Pendekatan ini mencegah satu istilah dipakai untuk beberapa makna yang berbeda ketika sistem mulai berkembang.

Prinsip definisi kontras

Sebuah konsep dianggap cukup jelas apabila dapat dibedakan dari konsep terdekatnya. Contoh: pembacaan meter tidak sama dengan konsumsi interval; waktu diterima server tidak sama dengan waktu pengukuran; nilai nol tidak sama dengan data hilang; meter offline tidak sama dengan gardu tanpa beban.

Daftar Isi Konseptual

1. Ringkasan Eksekutif

2. Tujuan dan Batas Ontologi

3. Prinsip Ontologis

4. Arsitektur Konseptual Berlapis

5. Taksonomi Entitas Inti

6. Relasi dan Kardinalitas

7. Semantik Pengukuran Listrik

8. Ontologi Waktu dan Siklus Data

9. Ontologi Status, Gangguan, dan Kualitas Data

10. Identitas, Konfigurasi, dan Lineage

11. Keamanan dan Tata Kelola

12. Pemetaan ke PostgreSQL

13. Pemetaan Ontologi ke Kebutuhan Anggaran

14. Tahapan Implementasi

15. Pertanyaan Terbuka dan Keputusan yang Harus Ditutup

Lampiran A. Kamus Istilah

Lampiran B. Contoh Objek Data Kanonik

1. Ringkasan Eksekutif

Sistem yang direncanakan bertujuan mengukur besaran listrik pada gardu tiga fasa melalui current transformer (CT) dan meter energi FORT FCN300-3E4Y, membaca data melalui komunikasi RS485 oleh ESP32, mengirimkannya menggunakan modem, serta menyimpan data terstruktur di PostgreSQL. Data tersebut selanjutnya dapat digunakan untuk pemantauan operasional, perhitungan energi, analisis susut, deteksi anomali, dan penguatan Machine Learning Analyze.

Ontologi diperlukan sebelum penyusunan anggaran karena daftar perangkat saja belum menjelaskan apa yang wajib diukur, data apa yang harus dipertahankan, kegagalan apa yang harus dapat dideteksi, keamanan apa yang dibutuhkan, dan bagaimana setiap objek akan berhubungan di database. Ontologi menjadi kontrak makna bersama antara pihak kelistrikan, instrumentasi, IoT, jaringan, database, aplikasi, dan analitik.

Dokumen ini menetapkan sembilan kelompok konsep utama: aset fisik, aset logis, lokasi, agen, observasi, kejadian, status, aturan, dan pengetahuan turunan. Setiap data yang masuk harus dapat ditelusuri kembali ke gardu, meter, CT, register, konfigurasi, waktu akuisisi, transformasi, dan kondisi komunikasi yang menghasilkannya.

Hasil yang diharapkan dari ontologi

Setelah ontologi disepakati, dokumen berikutnya dapat disusun lebih presisi: kebutuhan teknis, bill of quantity, spesifikasi pengadaan, desain wiring dan panel, desain firmware, kontrak payload, skema PostgreSQL, SOP instalasi, SOP commissioning, dashboard, dan rancangan integrasi ML.

2. Tujuan dan Batas Ontologi

2.1 Tujuan

Menyediakan kosakata baku agar istilah kelistrikan, IoT, komunikasi, database, dan analitik dipahami secara konsisten.

Menetapkan batas antara objek fisik, representasi digital, observasi, kejadian, status, dan pengetahuan turunan.

Menjadi fondasi penyusunan kebutuhan anggaran dan spesifikasi pengadaan.

Menentukan data minimum yang harus tersedia agar sistem dapat dipantau, diaudit, dan dikembangkan ke Machine Learning.

Mengurangi risiko salah tafsir data, khususnya antara register energi kumulatif, konsumsi interval, faktor CT, waktu pengukuran, dan waktu penerimaan data.

Membentuk dasar desain PostgreSQL yang stabil meskipun merek modem, protokol pengiriman, atau jumlah gardu berubah.

2.2 Batas Sistem Awal

Di dalam batas sistem

Di luar batas awal / tahap lanjutan

Gardu dan titik ukur tiga fasa

Rekayasa proteksi primer gardu secara menyeluruh

CT, meter FORT FCN300-3E4Y, RS485, transceiver, ESP32, modem, antena, catu daya, panel IoT

Penggantian sistem metering komersial resmi apabila perangkat hanya digunakan untuk monitoring teknis

Akuisisi register, timestamp, buffering, transmisi, ingestion, PostgreSQL, agregasi, dashboard, analitik

Keputusan hukum atau komersial yang hanya boleh memakai meter tersertifikasi tertentu

Pemantauan kesehatan perangkat dan kualitas data

Integrasi penuh ke seluruh sistem enterprise pada tahap awal

Integrasi konseptual ke Machine Learning Analyze

Model ML final sebelum data lapangan cukup dan tervalidasi

2.3 Asumsi Awal

Meter FORT FCN300-3E4Y digunakan sebagai perangkat pengukuran energi/power meter tiga fasa dan menyediakan antarmuka komunikasi RS485, sesuai informasi awal proyek.

ESP32 berperan sebagai edge controller/pembaca, bukan sebagai sumber kebenaran metrologi utama.

Modem menyediakan jalur komunikasi dari gardu ke sistem kantor atau server yang disetujui.

PostgreSQL menjadi penyimpanan utama data terstruktur; komponen ingestion berada di depan database sehingga perangkat lapangan tidak membuka koneksi langsung ke PostgreSQL.

Semua alamat register, skala, tipe data, byte order, pengaturan serial, serta perilaku faktor CT harus dikonfirmasi dari manual resmi atau pengujian commissioning.

3. Prinsip Ontologis

Prinsip

Makna Operasional

P1 — Realitas lebih dulu daripada tabel

Entitas didefinisikan berdasarkan objek atau kejadian nyata sebelum dipetakan menjadi tabel, kolom, topic, atau endpoint.

P2 — Aset tidak sama dengan observasi

Meter adalah aset; nilai 229,8 V adalah observasi yang dihasilkan meter pada waktu tertentu.

P3 — Pembacaan mentah tidak sama dengan nilai rekayasa

Register mentah harus disimpan atau dapat direkonstruksi. Nilai rekayasa dapat memerlukan skala, faktor CT, unit, dan interpretasi byte/word.

P4 — Energi kumulatif tidak sama dengan konsumsi interval

Register kWh total adalah keadaan kumulatif. Konsumsi lima menit/jam/hari merupakan nilai turunan dari selisih antarwaktu yang valid.

P5 — Nol tidak sama dengan tidak ada data

Nilai 0 adalah observasi. Data hilang, timeout, register invalid, dan meter offline adalah keadaan berbeda.

P6 — Waktu bersifat majemuk

Waktu meter, waktu polling ESP32, waktu pengiriman, dan waktu diterima server dapat berbeda dan harus disimpan sesuai kebutuhan.

P7 — Setiap nilai memiliki provenance

Nilai harus dapat dilacak ke perangkat, konfigurasi CT, versi firmware, register, aturan transformasi, dan waktu yang relevan.

P8 — Konfigurasi memiliki masa berlaku

Perubahan rasio CT, slave ID, baud rate, firmware, atau lokasi tidak boleh menimpa sejarah. Konfigurasi harus memiliki valid_from dan valid_to.

P9 — Kualitas adalah bagian dari data

Status kualitas, sumber, dan alasan penolakan bukan metadata tambahan yang boleh diabaikan; semuanya menentukan apakah nilai dapat dipakai.

P10 — Pengetahuan turunan harus dapat dijelaskan

Alarm, indikator susut, atau fitur ML harus menyimpan sumber data dan aturan pembentukannya.

4. Arsitektur Konseptual Berlapis

Ontologi disusun dalam beberapa lapisan agar keputusan perangkat tidak langsung bercampur dengan keputusan data dan analitik. Setiap lapisan memiliki tanggung jawab makna sendiri, tetapi tetap terhubung melalui relasi yang eksplisit.

Gambar 1. Lapisan ontologi dari kondisi dunia nyata hingga tata kelola dan tujuan bisnis.

Lapisan

Objek utama

Pertanyaan yang dijawab

Kondisi dunia nyata

Arus, tegangan, energi, beban, gangguan

Apa yang benar-benar terjadi pada gardu?

Aset fisik

Gardu, CT, meter, ESP32, modem, panel

Perangkat apa yang mewakili dan mengamati kondisi tersebut?

Komunikasi & edge

RS485, Modbus, serial, buffer, modem, jaringan

Bagaimana observasi dibaca dan dipindahkan?

Data & semantik

Raw register, engineering value, waktu, unit, kualitas

Apa arti setiap nilai dan seberapa dapat dipercaya?

Pengetahuan turunan

Agregat, indikator teknis, anomali, fitur ML

Apa kesimpulan yang dapat dibentuk dari data?

Tata kelola & tujuan

Anggaran, keamanan, operasi, audit, pemeliharaan

Mengapa sistem dibangun dan siapa bertanggung jawab?

5. Taksonomi Entitas Inti

Entitas inti dikelompokkan ke dalam sembilan kelas tingkat atas. Kelas ini stabil dan dapat dipertahankan meskipun perangkat, jumlah gardu, atau protokol komunikasi berubah.

Kelas tingkat atas

Definisi

Contoh

Physical Asset

Objek fisik yang memiliki keberadaan, lokasi, kondisi, dan siklus hidup.

Gardu, CT, meter, ESP32, modem, panel, antena, catu daya.

Logical Asset

Objek digital atau konfigurasi yang dipakai sistem tetapi tidak berdiri sebagai perangkat fisik.

Device ID, firmware, profil Modbus, topic MQTT, endpoint API, schema database.

Location

Tempat fisik atau posisi logis tempat aset berada atau data diasosiasikan.

Unit, gardu, panel, cubicle, titik ukur, feeder.

Agent

Pihak manusia, organisasi, atau sistem yang melakukan tindakan dan memiliki tanggung jawab.

Teknisi, admin, operator, unit pemilik aset, ingestion service, analytics engine.

Observation

Pernyataan tentang nilai suatu properti pada waktu tertentu.

Tegangan R, arus S, kWh total, RSSI, suhu panel.

Event

Sesuatu yang terjadi dan dapat mengubah keadaan atau menghasilkan rekam jejak.

Instalasi, polling, pengiriman, restart, kalibrasi, maintenance, alarm.

State

Keadaan suatu entitas pada periode tertentu.

ONLINE, DEGRADED, OFFLINE, VALID, SUSPECT, MAINTENANCE.

Rule

Ketentuan yang memvalidasi, mentransformasi, mengagregasi, atau mengendalikan tindakan.

Range check, deduplikasi, perhitungan kWh interval, retention, alert rule.

Derived Knowledge

Informasi yang dibentuk dari satu atau lebih observasi melalui aturan atau model.

Unbalance, load factor, indikasi susut, anomaly score, rekomendasi pemeriksaan.

5.1 Aset Fisik

Entitas

Definisi

Atribut minimum

Gardu

Lokasi/aset kelistrikan yang menjadi konteks utama pengukuran.

gardu_id, nama, unit, koordinat, status operasi

Measurement Point

Titik logis-fisik tempat besaran listrik diobservasi.

titik masuk gardu, sisi tertentu, panel tertentu

Three Phase Circuit

Sistem konduktor/fasa yang diukur.

R/S/T/N atau L1/L2/L3/N

Current Transformer

Perangkat transformasi arus primer menjadi arus sekunder terukur.

serial, rasio primer/sekunder, kelas, burden, polaritas

Energy Meter

Perangkat metrologi/power meter yang menghasilkan register pengukuran.

FORT FCN300-3E4Y, serial meter, alamat slave

RS485 Transceiver

Perantara level sinyal antara bus RS485 dan UART ESP32.

isolated/non-isolated, terminasi, proteksi

Edge Controller

Pengendali lokal yang membaca meter dan mengelola data.

ESP32, firmware, device ID

Modem

Perangkat komunikasi jarak jauh.

IMEI, SIM, operator, mode jaringan

Antenna

Komponen RF yang memengaruhi kualitas koneksi.

tipe, gain, lokasi pemasangan

Power Supply

Sumber daya bagi meter/edge/modem sesuai desain.

tegangan input/output, proteksi, backup

Enclosure Panel

Wadah dan lingkungan pemasangan perangkat.

rating IP, suhu, grounding, DIN rail

Protection Component

Komponen proteksi dan isolasi.

fuse, MCB, SPD, terminal shorting CT

5.2 Aset Logis dan Konfigurasi

Entitas

Definisi

Atribut minimum

Device Identity

Identitas digital unik untuk perangkat atau kombinasi perangkat.

device_id, certificate/key reference, lifecycle status

Meter Communication Profile

Konfigurasi komunikasi meter.

slave_id, baud_rate, parity, stop_bits, timeout

Register Definition

Definisi makna register meter.

address, function_code, data_type, word_order, scale, unit

CT Configuration

Konfigurasi transformasi arus yang berlaku pada periode tertentu.

ratio_primary, ratio_secondary, effective_from/to, adjustment_mode

Firmware Version

Versi perangkat lunak edge yang membentuk perilaku pembacaan.

version, checksum, release date, configuration schema

Transmission Profile

Aturan pengiriman data.

protocol, endpoint/topic, batch size, retry, QoS

Ingestion Contract

Kontrak payload dan validasi antara perangkat dan server.

schema_version, required fields, authentication, dedup key

Retention Policy

Aturan masa simpan data.

raw retention, aggregate retention, archive policy

5.3 Observasi

Jenis observasi

Definisi

Dimensi wajib

Voltage Observation

Nilai tegangan pada fasa atau pasangan fasa pada suatu waktu.

phase, value, unit, source register, quality

Current Observation

Nilai arus yang terkait fasa dan konfigurasi CT.

phase, raw/engineering value, CT config

Active Power Observation

Daya aktif total atau per fasa.

kW, sign convention, aggregation scope

Reactive Power Observation

Daya reaktif total atau per fasa.

kvar, quadrant/sign convention

Apparent Power Observation

Daya semu total atau per fasa.

kVA

Power Factor Observation

Faktor daya dengan semantik leading/lagging yang jelas.

value, sign/quadrant

Frequency Observation

Frekuensi sistem.

Hz

Cumulative Energy Observation

Register energi kumulatif dari meter.

kWh/kvarh/kVAh, direction, tariff/register type

Communication Observation

Pengamatan kondisi komunikasi.

RSSI, latency, retry_count, network type

Device Health Observation

Pengamatan kondisi perangkat.

uptime, reset reason, supply voltage, temperature bila tersedia

5.4 Kejadian

Jenis kejadian

Definisi

Installation Event

Aset dipasang pada lokasi dan konfigurasi tertentu.

Commissioning Event

Sistem diuji, dibandingkan, dan dinyatakan siap atau belum siap.

Configuration Change Event

Parameter CT, Modbus, firmware, interval, endpoint, atau mapping berubah.

Measurement Event

Satu aktivitas polling yang menghasilkan nol atau lebih observasi.

Transmission Event

Satu paket/batch dikirim dari edge ke server.

Receipt Event

Server menerima payload dan mencatat waktu serta hasil autentikasi.

Validation Event

Data diuji terhadap schema, range, urutan waktu, deduplikasi, dan aturan kualitas.

Maintenance Event

Perangkat diperiksa, dibersihkan, diganti, diperbaiki, atau dikalibrasi.

Device Restart Event

ESP32/modem/meter mengalami restart atau power cycle.

Meter Reset Event

Register atau kondisi meter berubah akibat reset, replacement, rollover, atau konfigurasi.

Communication Failure Event

Timeout, CRC error, jaringan putus, autentikasi gagal, atau endpoint tidak tersedia.

Alarm Event

Aturan mendeteksi kondisi yang memerlukan perhatian.

6. Relasi dan Kardinalitas

Relasi menjelaskan bagaimana entitas terhubung. Implementasi database boleh menggunakan foreign key, tabel penghubung, atau event history, tetapi makna relasinya harus tetap sama.

Relasi

Makna

Contoh

Catatan

Part Of

A merupakan bagian dari B.

MeasurementPoint partOf Gardu

Banyak titik ukur dapat menjadi bagian satu gardu.

Installed At

A dipasang pada lokasi B selama periode tertentu.

EnergyMeter installedAt Panel

Lokasi harus historis, bukan hanya nilai terbaru.

measures

A mengukur properti B pada objek C.

Meter measures current pada ThreePhaseCircuit

Dapat total atau per fasa.

Connected Through

A berkomunikasi melalui B.

Meter connectedThrough RS485Transceiver

Topologi dan port harus dapat diaudit.

Read By

A dibaca oleh B.

Meter readBy ESP32

Satu edge dapat membaca satu atau beberapa meter sesuai desain.

Transmitted By

Payload dikirim oleh perangkat tertentu.

TelemetryBatch transmittedBy Modem/Edge

Identitas sumber wajib.

Received By

Payload diterima oleh service tertentu.

TelemetryBatch receivedBy IngestionService

Mencatat server time dan hasil validasi.

Generated By

Observasi atau event dihasilkan oleh entitas.

VoltageObservation generatedBy MeasurementEvent

Menjaga provenance.

Derived From

Nilai turunan berasal dari sumber.

IntervalEnergy derivedFrom dua CumulativeEnergyObservation

Sumber dan rule version wajib dapat dilacak.

Uses Configuration

Aktivitas memakai konfigurasi yang berlaku.

MeasurementEvent usesConfiguration CTConfiguration

Konfigurasi harus temporal.

Has State

Entitas memiliki keadaan pada periode tertentu.

Device hasState ONLINE

State history lebih penting daripada kolom status tunggal.

Maintained By

Aset dipelihara agen.

Meter maintainedBy Technician/Vendor

Mendukung akuntabilitas.

Stored In

Representasi data disimpan pada repositori.

Observation storedIn PostgreSQL

Tidak mengubah realitas yang diwakilinya.

Supports 

Objek atau data mendukung tujuan lain.

GarduTelemetry supports LossAnalysis

Tidak berarti menjadi satu-satunya dasar keputusan.

6.1 Kardinalitas Kunci

Satu Gardu memiliki satu atau lebih Measurement Point; satu Measurement Point berada pada satu konteks Gardu dalam satu periode.

Satu Measurement Point dapat memiliki beberapa instalasi meter sepanjang waktu, tetapi hanya instalasi aktif yang berlaku pada satu interval tertentu kecuali dirancang redundan.

Satu Energy Meter dapat menghasilkan banyak Measuremen Event dan Observation.

Satu Observation wajib terkait tepat satu Measurement Event, satu sumber register/logis, satu waktu efektif, satu unit, dan satu status kualitas.

Satu Derived Knowledge dapat berasal dari banyak Observation dan satu atau lebih Rule/Model Version.

Satu konfigurasi CT dapat dipakai banyak observasi selama masa berlakunya, tetapi satu observasi tidak boleh ambigu terhadap konfigurasi CT yang digunakan.

7. Semantik Pengukuran Listrik

7.1 Lapisan Nilai

Lapisan nilai

Definisi

Contoh

Kebijakan penyimpanan

Raw Register Value

Nilai bit/word yang dibaca langsung dari register sebelum interpretasi.

Dua register 16-bit: 0x43E5 dan 0xCCCD

Disimpan untuk commissioning/audit atau minimal dapat direkonstruksi.

Decoded Value

Nilai setelah tipe data dan byte/word order diterapkan.

float 459,6

Masih belum tentu memasukkan scale atau CT.

Scaled Meter Value

Nilai setelah faktor skala register meter.

45,96 A sekunder

Harus mencatat register definition/version.

Engineering Value

Nilai yang telah dinormalisasi ke unit dan kondisi sistem.

459,6 A primer setelah rasio CT 50/5

Wajib terkait CT configuration dan unit.

Derived Metric

Nilai hasil perhitungan beberapa observasi.

kWh interval, unbalance %, load factor

Wajib menyimpan rule/version dan sumber.

7.2 CT sebagai Objek Metrologi dan Konfigurasi

CT bukan sekadar angka rasio. Ia adalah aset fisik dengan identitas, arah/polaritas, fasa, kelas akurasi, burden, kondisi, dan hubungan pemasangan. Di sisi data terdapat CT Configuration yang menyatakan rasio dan aturan transformasi yang berlaku pada periode tertentu. Pemisahan ini diperlukan karena CT dapat diganti, salah arah, tertukar antar-fasa, atau parameternya diubah di meter.

Keputusan penting yang belum ditutup

Harus dipastikan apakah register arus, daya, dan energi yang dibaca dari FCN300-3E4Y sudah mengaplikasikan rasio CT internal meter atau masih merupakan nilai sisi sekunder. Sistem tidak boleh mengalikan rasio CT dua kali.

7.3 Energi Kumulatif dan Konsumsi Interval

Cumulative Energy Observation adalah pembacaan register energi total pada waktu tertentu. IntervalEnergy adalah pengetahuan turunan yang dihitung dari perbedaan dua pembacaan kumulatif yang valid dan kompatibel.

interval_energy_kwh = current_total_kwh - previous_total_kwhSyarat valid:- device/meter dan register yang sama- konfigurasi CT dan skala kompatibel- current_time > previous_time- tidak ada reset, replacement, rollover, atau perubahan arah energi- kedua observasi memiliki kualitas yang memenuhi aturan

Selisih negatif tidak boleh otomatis dianggap konsumsi negatif. Sistem harus memeriksa reset meter, penggantian meter, rollover, perubahan register, perubahan faktor CT, kesalahan urutan waktu, atau data terlambat.

7.4 Fasa dan Ruang Lingkup

Dimensi

Nilai yang disarankan

Makna

phase

R, S, T, N, TOTAL atau L1, L2, L3 sesuai standar proyek

Menentukan konduktor atau agregasi yang diwakili.

measurement_scope

PHASE_TO_NEUTRAL, PHASE_TO_PHASE, PER_PHASE, THREE_PHASE_TOTAL

Mencegah tegangan atau daya salah ditafsirkan.

energy_direction

IMPORT, EXPORT, NET, UNKNOWN

Membedakan arah energi bila didukung.

reactive_quadrant

Q1, Q2, Q3, Q4, LEADING, LAGGING, UNKNOWN

Menjelaskan semantik daya reaktif/faktor daya.

unit

V, A, kW, kvar, kVA, Hz, kWh, kvarh, %

Unit eksplisit; tidak hanya tersirat dari nama kolom.

8. Ontologi Waktu dan Siklus Data

Gambar 2. Siklus hidup data dan prinsip lineage dari fenomena fisik sampai analitik.

8.1 Jenis Timestamp

Timestamp

Definisi

Wajib/opsional

Risiko bila diabaikan

meter_time

Waktu internal meter bila tersedia.

Opsional, perlu sinkronisasi

Clock drift atau waktu meter salah.

sampled_at

Waktu ESP32 melakukan polling/menganggap observasi berlaku.

Wajib

Menjadi waktu utama bila meter tidak memberi timestamp.

queued_at

Waktu data dimasukkan ke buffer lokal.

Disarankan

Mendeteksi antrean saat jaringan putus.

sent_at

Waktu payload dikirim dari edge.

Disarankan

Mengukur keterlambatan pengiriman.

received_at

Waktu ingestion menerima payload.

Wajib, dibuat server

Tidak boleh menggantikan sampled_at.

validated_at

Waktu data selesai melewati quality gate.

Disarankan

Membedakan diterima dan diterima sebagai data valid.

effective_from/to

Masa berlaku instalasi atau konfigurasi.

Wajib untuk konfigurasi

Mencegah sejarah tertimpa konfigurasi terbaru.

8.2 Urutan dan Keterlambatan

Setiap payload sebaiknya membawa sequence_no yang monoton per device atau boot session. Kombinasi device_id, boot_id/epoch, sequence_no, dan sampled_at membantu mendeteksi duplikasi, kehilangan paket, pengiriman ulang, data terlambat, dan restart perangkat.

Kondisi

Definisi ontologis

Penanganan

On-time

Diterima dalam batas keterlambatan normal.

Proses biasa.

Late

Waktu pengukuran lebih lama daripada batas keterlambatan, tetapi data masih valid.

Simpan; agregasi dapat dihitung ulang.

Duplicate

Observasi yang sama dikirim ulang.

Deduplikasi dengan idempotency key.

Out-of-order

Urutan penerimaan berbeda dari urutan pengukuran.

Urutkan berdasarkan sampled_at/sequence; jangan menghapus otomatis.

Missing interval

Tidak ada observasi pada periode yang diharapkan.

Buat data-quality event; jangan isi nol.

Clock anomaly

Waktu perangkat terlalu jauh dari server atau mundur.

Tandai SUSPECT/INVALID sesuai kebijakan.

9. Ontologi Status, Gangguan, dan Kualitas Data

9.1 Status Siklus Hidup Perangkat

Status

Definisi

PLANNED

Sudah direncanakan tetapi belum dipasang.

INSTALLED

Sudah terpasang tetapi belum lulus commissioning.

COMMISSIONING

Sedang menjalani verifikasi wiring, komunikasi, rasio, dan pembandingan nilai.

ONLINE

Berfungsi normal dan mengirim data dalam toleransi.

DEGRADED

Masih mengirim data tetapi kualitas/performa menurun.

OFFLINE

Tidak dapat dihubungi dalam batas waktu yang ditetapkan.

MAINTENANCE

Sengaja dihentikan atau dibatasi untuk pekerjaan pemeliharaan.

SUSPENDED

Tidak digunakan sementara karena keputusan operasional/keamanan.

DECOMMISSIONED

Dilepas atau tidak lagi digunakan sebagai sumber aktif.

9.2 Status Komunikasi

Kode status

Makna

Tidak boleh disimpulkan sebagai

OK

Respons diterima dan lolos pemeriksaan komunikasi.

Data pasti benar secara metrologi.

TIMEOUT

Tidak ada respons dalam waktu tunggu.

Beban gardu nol.

CRC_ERROR

Frame diterima tetapi integritas Modbus gagal.

Nilai register valid.

ILLEGAL_FUNCTION/ADDRESS

Meter menolak function/address.

Meter rusak secara keseluruhan.

SERIAL_CONFIG_ERROR

Baud/parity/stop-bit/slave tidak cocok.

Gangguan jaringan seluler.

NETWORK_DOWN

Modem tidak memiliki jalur jaringan.

RS485 atau meter gagal.

AUTH_FAILED

Perangkat gagal diautentikasi server.

Tidak ada data di buffer lokal.

SERVER_UNAVAILABLE

Endpoint tidak dapat melayani.

Perangkat lapangan mati.

9.3 Status Kualitas Observasi

Status

Definisi

VALID

Nilai memenuhi schema, komunikasi, rentang, waktu, dan konsistensi yang ditetapkan.

SUSPECT

Nilai tersedia tetapi memiliki indikasi yang memerlukan kehati-hatian.

INVALID

Nilai tidak boleh dipakai untuk perhitungan utama.

MISSING

Observasi yang diharapkan tidak tersedia; bukan nilai nol.

ESTIMATED

Nilai diisi melalui metode estimasi yang terdokumentasi.

DUPLICATE

Observasi identik/ekuivalen telah diterima sebelumnya.

LATE

Observasi valid tetapi datang melewati batas waktu normal.

NOT_APPLICABLE

Parameter tidak didukung atau tidak relevan untuk konfigurasi tersebut.

9.4 Dimensi Kualitas

Dimensi

Pertanyaan uji

Contoh aturan

Completeness

Apakah seluruh parameter dan interval yang wajib tersedia?

Expected sample count per hour.

Validity

Apakah tipe, unit, range, dan schema benar?

Tegangan/arus di dalam batas engineering yang ditetapkan.

Temporal continuity

Apakah urutan waktu dan interval masuk akal?

Tidak ada time reversal; gap dicatat.

Consistency

Apakah parameter saling konsisten?

kVA secara wajar berkaitan dengan kW dan kvar.

Phase coherence

Apakah fasa, CT, dan tegangan tidak tertukar?

Pola fasa dan polaritas diuji saat commissioning.

Communication integrity

Apakah frame/payload utuh dan autentik?

CRC, schema, signature/token, checksum.

Traceability

Apakah nilai dapat dilacak ke sumber dan konfigurasi?

source_register_id + config version.

Freshness

Apakah data cukup baru untuk tujuan penggunaannya?

Dashboard real-time berbeda SLA dari analitik harian.

10. Identitas, Konfigurasi, dan Lineage

10.1 Hierarki Identitas

Level

Contoh identifier

Ketentuan

Organisasi/Unit

unit_id

Tidak digunakan sebagai pengganti gardu_id.

Gardu

gardu_id

Stabil walau meter diganti.

Titik ukur

measurement_point_id

Mewakili posisi pengukuran, bukan perangkat.

Aset meter

meter_asset_id / serial_number

Berpindah lokasi harus membentuk installation history.

Edge controller

edge_device_id

Unik dan dikelola sepanjang lifecycle.

Modem

modem_asset_id / IMEI

Dapat diganti tanpa mengubah gardu_id.

Instalasi

installation_id

Mengikat aset, lokasi, waktu, dan konfigurasi.

Measurement event

measurement_event_id

Satu polling/aktivitas akuisisi.

Observation

observation_id

Identitas atomik atau key komposit yang idempoten.

Payload

message_id / batch_id

Untuk deduplikasi dan audit transmisi.

10.2 Konfigurasi Temporal

Konfigurasi yang dapat mengubah makna nilai tidak boleh hanya disimpan sebagai kolom terbaru pada master device. Setiap perubahan harus membentuk versi baru yang memiliki masa berlaku.

Konfigurasi

Mengapa temporal

Atribut penting

CT Configuration

Mengubah arus, daya, dan energi engineering.

ratio, phase mapping, polarity, effective_from/to

Meter Communication Profile

Mengubah cara register diakses.

slave, serial settings, timeout, effective_from/to

Register Map Version

Mengubah interpretasi alamat, tipe, skala.

vendor/model/manual version, checksum, validity

Firmware Configuration

Mengubah interval polling, batching, validasi.

firmware version, config hash, deployed_at

Transmission Profile

Mengubah endpoint, protocol, retry, payload schema.

schema_version, endpoint/topic, security profile

Installation

Mengubah hubungan aset-lokasi.

asset IDs, measurement_point, installed/removed time

10.3 Minimum Lineage

Observation  -> generatedBy MeasurementEvent  -> reads RegisterDefinition  -> producedBy EnergyMeter  -> installedThrough Installation  -> uses CTConfiguration + MeterCommunicationProfile  -> acquiredBy EdgeController + FirmwareVersion  -> includedIn TelemetryBatch  -> receivedBy IngestionService  -> validatedBy DataQualityRuleVersion  -> storedIn PostgreSQL

11. Keamanan dan Tata Kelola

Keamanan dipandang sebagai bagian dari ontologi karena identitas, kewenangan, credential, dan tindakan merupakan entitas serta relasi yang harus dicatat. Pengamanan tidak boleh hanya berupa konfigurasi jaringan yang tidak terdokumentasi.

Konsep

Definisi

Implementasi minimum

Device Credential

Rahasia/sertifikat/token yang membuktikan identitas perangkat.

Unik per device; dapat dicabut dan dirotasi.

Authentication Event

Kejadian perangkat atau pengguna membuktikan identitas.

Hasil sukses/gagal dan alasan.

Authorization Policy

Aturan tindakan yang diizinkan untuk identitas tertentu.

Device hanya mengirim untuk device_id sendiri.

Encrypted Channel

Saluran yang melindungi data dalam transit.

TLS untuk MQTT/HTTPS bila arsitektur mendukung.

Audit Event

Rekaman tindakan yang penting secara operasional/keamanan.

Perubahan konfigurasi, login admin, rotate credential.

Data Ownership

Penetapan unit pemilik dan penanggung jawab data.

Owner, steward, operator.

Retention Policy

Aturan penyimpanan, arsip, dan penghapusan.

Berbeda untuk raw, agregat, log, dan audit.

Access Role

Peran pengguna/sistem dan hak akses.

Viewer, operator, engineer, admin, service account.

Prinsip keamanan arsitektur

Perangkat lapangan tidak diberikan username dan password PostgreSQL serta tidak membuka koneksi database langsung melalui internet. ESP32 mengirim ke broker atau API ingestion; ingestion melakukan autentikasi, validasi, deduplikasi, dan penulisan database.

12. Pemetaan ke PostgreSQL

Ontologi tidak identik dengan skema fisik database, tetapi memberikan struktur logis yang dapat diterjemahkan ke PostgreSQL. Pemisahan raw, normalized, event, configuration, dan derived data disarankan agar data tetap dapat diaudit dan dikembangkan.

12.1 Kelompok Tabel Logis

Kelompok tabel

Isi

Tujuan

master_location

unit, gardu, measurement_point

Konteks lokasi yang stabil.

asset

meter, CT, ESP32, modem, antena, power supply

Master aset fisik dan lifecycle.

installation_history

hubungan aset-lokasi-periode

Menjaga sejarah pemasangan/penggantian.

device_identity

device ID, credential reference, firmware

Identitas digital dan status provisioning.

configuration_version

CT, Modbus, register map, transmission

Konfigurasi temporal dan versioned.

telemetry_message

payload/batch yang diterima

Audit transmisi, deduplikasi, receive status.

measurement_event

aktivitas polling

Satu event dapat menghasilkan banyak observasi.

observation_raw

register raw/decoded

Menjaga sumber paling dekat dengan meter.

observation_normalized

engineering value dengan unit dan quality

Sumber dashboard dan analitik umum.

device_event

restart, failure, maintenance, configuration change

Event historis non-observasi.

data_quality_event

gap, invalid, suspect, duplicate, late

Alasan dan hasil quality gate.

aggregate_interval

1 menit/15 menit/jam/hari

Data siap konsumsi dengan rule version.

derived_metric

unbalance, load factor, loss indicator

Hasil aturan/analitik terjelaskan.

ml_feature_snapshot

fitur per gardu/periode

Input model yang dapat direproduksi.

alarm_event

alert dan lifecycle penanganan

Open, acknowledged, resolved.

12.2 Kunci dan Idempotensi

Kunci unik harus mencegah duplikasi tanpa membuang data sah yang datang terlambat. Salah satu kandidat idempotency key adalah hash dari device_id, boot_id, sequence_no, sampled_at, register_map_version, dan payload schema version. Bentuk final disesuaikan firmware dan protokol.

Objek

Kunci kandidat

Telemetry message

message_id atau device_id + boot_id + sequence_no

Measurement event

device_id + boot_id + poll_sequence

Observation

measurement_event_id + register_definition_id + phase/scope

Configuration

configuration_id + version atau entity_id + effective_from

Aggregate

measurement_point_id + metric + interval_start + rule_version

12.3 Contoh Model Observasi Kanonik

observation_idmeasurement_event_idmeasurement_point_idmeter_asset_idregister_definition_idparameter_codephasemeasurement_scoperaw_valueengineering_valueunitquality_statusquality_reasonsampled_atreceived_atct_configuration_idregister_map_versionfirmware_versioncreated_at

13. Pemetaan Ontologi ke Kebutuhan Anggaran

Anggaran sebaiknya disusun dari kemampuan yang dibutuhkan, bukan hanya daftar barang. Setiap kelompok anggaran harus dapat ditelusuri ke entitas, risiko, dan fungsi ontologis yang didukung.

Kelompok anggaran

Objek ontologi yang didanai

Komponen contoh

A. Instrumentasi utama

CurrentTransformer, EnergyMeter, MeasurementPoint

CT per fasa, meter FORT FCN300-3E4Y, terminal CT, fuse pengukuran, kabel instrumentasi.

B. Edge dan komunikasi lokal

RS485Transceiver, EdgeController, PowerSupply

ESP32 industrial/board, isolated RS485, DC supply, surge protection, watchdog.

C. Komunikasi jarak jauh

Modem, Antenna, TransmissionProfile

Modem 4G/LTE, antena, SIM, paket data, instalasi antena.

D. Panel dan instalasi

EnclosurePanel, ProtectionComponent, InstallationEvent

Box/panel, DIN rail, terminal, gland, grounding, wiring, label, pekerjaan pemasangan.

E. Infrastruktur server

IngestionService, PostgreSQL, Broker/API

Server/VM, storage, backup, domain/VPN, broker/API, monitoring.

F. Perangkat lunak

Firmware, ingestion, dashboard, configuration management

Pengembangan firmware, API, schema database, dashboard, OTA/configuration tools.

G. Engineering & commissioning

CommissioningEvent, Calibration/Comparison, QualityRule

Survey, desain, konfigurasi, test RS485, pembandingan nilai, dokumentasi as-built.

H. Keamanan

DeviceCredential, AuthorizationPolicy, AuditEvent

Credential provisioning, TLS/VPN, firewall, secret management, audit log.

I. Operasi & pemeliharaan

MaintenanceEvent, DeviceState, spare asset

Inspeksi, kalibrasi/verifikasi, penggantian, spares, kunjungan lapangan.

J. Pelatihan & dokumentasi

Agent, SOP, Governance

Pelatihan operator/teknisi, SOP, manual, daftar aset, troubleshooting.

K. Kontingensi

Risk/FailureState

Cadangan perangkat, variasi sinyal, modifikasi panel, kondisi lapangan tak terduga.

13.1 Struktur CAPEX dan OPEX

Jenis

Cakupan

CAPEX

Meter, CT, ESP32/edge, transceiver, modem, antena, panel, proteksi, server awal, instalasi, engineering, commissioning, pengembangan awal.

OPEX

Paket data SIM, hosting/VM, backup, domain/VPN, monitoring, maintenance, kunjungan, penggantian perangkat, kalibrasi/verifikasi, dukungan software.

Contingency

Persentase atau pos khusus untuk perubahan kondisi panel, penguatan sinyal, spare, kebutuhan isolasi/proteksi, dan perubahan teknis hasil survei.

13.2 Prinsip Penyusunan Bill of Quantity

Setiap item memiliki referensi kebutuhan atau risiko yang dilayani.

Pisahkan item per gardu, item bersama (shared infrastructure), dan item cadangan/spare.

Pisahkan biaya pembelian, instalasi, konfigurasi, commissioning, dan operasi tahunan.

Cantumkan tingkat kepastian: confirmed, provisional, optional, atau contingency.

Jangan mengunci merek perangkat pendukung sebelum survei kompatibilitas, lingkungan, dan keamanan selesai.

Meter, CT, dan proteksi harus diperlakukan sebagai satu rantai pengukuran; penghematan pada satu komponen dapat menurunkan kualitas keseluruhan.

14. Tahapan Implementasi

Fase

Tujuan

Keluaran minimum

Fase 0 — Ontologi dan kebutuhan

Menyepakati istilah, batas, titik ukur, tujuan, parameter, status kualitas, keamanan, dan kebutuhan data.

Dokumen ontologi, requirement register, daftar keputusan terbuka.

Fase 1 — Survei dan desain detail

Memeriksa panel/gardu, rasio CT, ruang pemasangan, sumber daya, sinyal seluler, grounding, dan keselamatan.

Site survey, wiring concept, device selection, BoQ draft.

Fase 2 — Proof of Concept satu gardu

Menguji satu rangkaian lengkap dari meter ke PostgreSQL.

Firmware awal, register map tervalidasi, ingestion, tabel raw/normalized, dashboard teknis.

Fase 3 — Pilot beberapa gardu

Menguji variasi kondisi lokasi dan stabilitas operasi.

SLA awal, remote monitoring, SOP maintenance, evaluasi biaya aktual.

Fase 4 — Produksi

Standardisasi, hardening keamanan, deployment terkontrol, dan support.

Spesifikasi final, commissioning checklist, monitoring, backup, dokumentasi as-built.

Fase 5 — Integrasi analitik dan ML

Membangun fitur gardu dan menghubungkan ke Machine Learning Analyze.

Agregat, unbalance, load factor, loss indicator, anomaly detection, model governance.

14.1 Gate Keputusan

Gate

Kriteria minimum sebelum lanjut

G0: Ontologi disetujui

Istilah inti, titik ukur, pemilik data, dan tujuan penggunaan telah disepakati.

G1: Desain dapat dianggarkan

Survei, kebutuhan perangkat, proteksi, komunikasi, server, dan pekerjaan lapangan cukup jelas untuk BoQ.

G2: PoC tervalidasi

Nilai dibandingkan dengan referensi, komunikasi stabil, buffer/retry bekerja, data tersimpan lengkap.

G3: Pilot layak produksi

Ketersediaan, kualitas data, maintenance, keamanan, dan biaya operasional dapat diterima.

G4: Data layak ML

Coverage, stabilitas timestamp, perubahan konfigurasi, dan label kejadian cukup untuk membangun fitur yang dapat dipercaya.

15. Pertanyaan Terbuka dan Keputusan yang Harus Ditutup

ID

Keputusan

Prioritas

Sumber penutupan

O-01

Dokumen register Modbus resmi FCN300-3E4Y: alamat, function code, tipe data, skala, byte/word order.

Kritis

Vendor/manual/pengujian

O-02

Nilai arus/daya/energi register sudah atau belum mengaplikasikan rasio CT meter.

Kritis

Manual + bench test

O-03

Rasio, kelas, burden, ukuran, dan jumlah CT per gardu.

Kritis

Survey kelistrikan

O-04

Topologi tegangan 3 fasa 4 kawat dan titik pengambilan tegangan.

Kritis

Survey + desain wiring

O-05

Kebutuhan isolasi RS485, terminasi, biasing, grounding, dan surge protection.

Tinggi

Engineering panel

O-06

Model modem, interface ke ESP32, operator/SIM, antena, dan kualitas sinyal lokasi.

Tinggi

Survey RF/telekomunikasi

O-07

Protokol pengiriman: MQTT atau HTTPS; server on-premise, cloud, atau hybrid.

Tinggi

Arsitektur TI

O-08

Interval polling, interval kirim, ukuran buffer, dan target recovery setelah outage.

Tinggi

Operasional + biaya data

O-09

Metode sinkronisasi waktu dan toleransi clock drift.

Tinggi

Firmware + server

O-10

Kebutuhan catu daya, backup, watchdog, dan restart otomatis.

Tinggi

Engineering perangkat

O-11

Parameter minimum untuk dashboard awal dan parameter tambahan untuk ML.

Sedang

User/analitik

O-12

Retention raw, normalized, agregat, log, dan audit.

Sedang

Data governance

O-13

Mekanisme OTA firmware/remote configuration dan batas kewenangan.

Sedang

Security + operations

O-14

Standar commissioning, alat pembanding, toleransi, dan bukti foto/as-built.

Kritis

Metrologi/K3/operasi

O-15

Apakah data digunakan untuk monitoring teknis, perhitungan susut, atau fungsi komersial.

Kritis

Pemilik proses/kebijakan

15.1 Informasi Minimum untuk Menyusun Anggaran Awal

Jumlah gardu dan satuan titik ukur per gardu.

Foto panel, single-line diagram, ruang pemasangan, sumber tegangan bantu, dan kondisi grounding.

Rasio/kebutuhan CT dan apakah CT sudah tersedia atau harus disediakan.

Ketersediaan serta dokumen teknis meter FORT FCN300-3E4Y.

Kualitas sinyal seluler dan operator yang tersedia di setiap lokasi.

Lokasi server, konektivitas kantor, kebijakan keamanan, dan kebutuhan akses pengguna.

Target interval data dan kebutuhan lama penyimpanan.

Lingkup pekerjaan: perangkat saja, pemasangan, commissioning, software, support, atau paket lengkap.

Lampiran A. Kamus Istilah

Istilah

Definisi operasional

Aktual/Observed

Nilai yang benar-benar dihasilkan oleh proses pengukuran, bukan estimasi.

Aggregate

Ringkasan observasi pada interval tertentu seperti 15 menit, jam, atau hari.

Boot ID

Identitas satu sesi sejak perangkat menyala/restart, membantu membedakan sequence yang kembali ke nol.

CT

Current transformer; aset yang mentransformasikan arus primer menjadi arus sekunder untuk pengukuran.

Cumulative energy

Energi total yang terus bertambah pada register meter.

Data lineage

Rantai keterlacakan dari nilai analitik kembali ke observasi, register, perangkat, konfigurasi, dan kejadian.

Derived metric

Nilai yang dihitung dari observasi melalui aturan atau model.

Edge controller

Perangkat komputasi lokal yang mengakuisisi, memvalidasi awal, membuffer, dan mengirim data.

Engineering value

Nilai yang sudah ditransformasikan ke unit dan skala sistem yang digunakan pengguna.

Idempotency

Sifat pemrosesan yang mencegah pengiriman ulang menciptakan data ganda.

Ingestion service

Layanan server yang menerima, mengautentikasi, memvalidasi, dan menulis data.

Interval energy

Energi yang digunakan pada selang waktu tertentu, biasanya hasil selisih register kumulatif.

Measurement event

Satu aktivitas pengambilan data yang dapat menghasilkan banyak observasi.

Measurement point

Posisi pengukuran yang tetap secara bisnis/kelistrikan walaupun perangkatnya dapat diganti.

Modbus RTU

Protokol komunikasi serial yang umum digunakan di atas RS485.

Observation

Nilai suatu properti pada waktu tertentu dengan unit, sumber, dan kualitas.

Provenance

Informasi asal-usul data dan proses yang membentuknya.

Raw register

Nilai yang dibaca langsung dari alamat register sebelum interpretasi lengkap.

RS485

Lapisan komunikasi diferensial serial; bukan nama lengkap semantik data.

Telemetry

Data pengukuran dan kesehatan perangkat yang dikirim dari lokasi jauh.

Time-series

Data yang diindeks terutama berdasarkan waktu dan sumber pengukuran.

Unbalance

Ketidakseimbangan antar-fasa yang dihitung dengan definisi/rumus yang ditetapkan.

Quality status

Label yang menyatakan kelayakan observasi untuk penggunaan tertentu.

Lampiran B. Contoh Objek Data Kanonik

Contoh berikut bersifat konseptual. Nama field dan parameter final harus menyesuaikan register map, protokol, dan keputusan arsitektur.

{  "schema_version": "1.0",  "message_id": "GARDU-MJK-001-BOOT42-000182731",  "device_id": "GARDU-MJK-001",  "boot_id": "BOOT42",  "sequence_no": 182731,  "measurement_point_id": "MP-MJK-001-INCOMING",  "meter_asset_id": "MTR-FORT-0001",  "sampled_at": "2026-08-04T08:10:00+07:00",  "sent_at": "2026-08-04T08:10:04+07:00",  "configuration": {    "ct_configuration_id": "CTCFG-001-V1",    "register_map_version": "FCN300-3E4Y-TBD",    "firmware_version": "0.1.0"  },  "observations": [    {      "parameter": "VOLTAGE",      "phase": "R",      "scope": "PHASE_TO_NEUTRAL",      "raw_value": null,      "engineering_value": 229.8,      "unit": "V",      "quality": "VALID"    },    {      "parameter": "CUMULATIVE_ACTIVE_ENERGY_IMPORT",      "phase": "TOTAL",      "scope": "THREE_PHASE_TOTAL",      "engineering_value": 128456.72,      "unit": "kWh",      "quality": "VALID"    }  ],  "communication": {    "modbus_status": "OK",    "network_status": "OK",    "rssi_dbm": -73,    "retry_count": 0  }}

Penutup

Ontologi ini menempatkan proyek pengukuran gardu sebagai sistem informasi-fisik yang utuh: fenomena listrik diamati oleh rantai metrologi, dibaca oleh edge, dipindahkan melalui komunikasi, diverifikasi oleh ingestion, disimpan secara temporal di PostgreSQL, lalu diolah menjadi informasi dan pengetahuan. Dengan fondasi ini, penyusunan anggaran dapat dilakukan berdasarkan kemampuan, risiko, dan kebutuhan operasional yang nyata—bukan sekadar membeli meter, ESP32, dan modem secara terpisah.

Versi berikutnya sebaiknya dibuat setelah dokumen teknis meter, rasio CT, foto panel, kebutuhan jumlah gardu, model modem, serta pilihan server tersedia. Revisi tersebut dapat menambahkan ontologi persyaratan, matriks traceability, bill of quantity, diagram wiring konseptual, skema PostgreSQL fisik, dan acceptance criteria commissioning.