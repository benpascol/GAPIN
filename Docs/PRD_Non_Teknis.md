# Dokumen Proyek: Sistem Monitoring Gardu Pintar (NODE)

Berikut adalah penjelasan sederhana mengenai rancangan sistem **NODE** (Sistem Monitoring Gardu Pintar) yang sedang dikembangkan.

---

## 1. Konsep Utama Alat

Sistem **NODE** adalah sebuah alat perantara otomatis (*Gateway*) yang dipasang di dalam gardu listrik. Fungsinya mirip jembatan penghubung:
1. **Bagian Bawah (Lokal):** Berkomunikasi langsung dengan meteran listrik (kWh meter) di dalam gardu untuk mengambil data kelistrikan.
2. **Bagian Atas (Internet):** Mengubah data dari meteran tersebut lalu mengirimkannya secara langsung (*real-time*) ke server/pusat data PLN menggunakan jaringan internet seluler (4G).

Alat ini dirancang untuk bekerja secara mandiri tanpa perlu ditunggui atau dipencet oleh petugas. Sangat cocok dipasang pada gardu-gardu listrik yang lokasinya tersebar luas di wilayah Malang Raya dan Kota Batu.

---

## 2. Komponen Utama yang Digunakan

Alat ini dibangun menggunakan perangkat keras kelas industri agar awet dan tidak mudah rusak:

* **Otak Sistem (ESP32):** Sebuah komputer mini yang mengatur semua pekerjaan, mulai dari membaca meteran listrik hingga memerintahkan modem untuk mengirim data.
* **Modem Internet 4G (SIMCom A7670C):** Alat pemancar sinyal yang fungsinya mirip *handphone*. Alat ini menggunakan kartu SIM untuk mengirim pesan data kelistrikan ke server PLN.
* **Kabel Komunikasi (Modul XY-017):** Komponen penerjemah sinyal agar "Otak Sistem" bisa mengerti bahasa komunikasi dari mesin meteran listrik.
* **Jam Digital Akurat (DS3231):** Modul jam yang sangat presisi dan tahan terhadap suhu panas di dalam gardu. Berguna untuk mencatat waktu (jam dan menit) kapan data kelistrikan diambil.
* **Penyedia Listrik (MeanWell LRS-35):** Alat pengubah arus listrik PLN (AC) menjadi listrik tegangan rendah (DC) untuk menghidupkan seluruh komponen dengan stabil, bahkan saat modem internet sedang bekerja keras mencari sinyal.

---

## 3. Susunan Pengkabelan

Untuk mencegah tabrakan data (misalnya saat sistem sedang sibuk membaca meteran tapi tiba-tiba modem juga ingin mengirim pesan), "Otak Sistem" memisahkan jalur komunikasi kabelnya secara rapi:

* **Jalur 1:** Khusus digunakan untuk mengobrol dengan **Meteran Listrik**.
* **Jalur 2:** Khusus digunakan untuk mengobrol dengan **Modem Internet 4G**.
* **Jalur 3:** Khusus digunakan untuk mengecek waktu ke **Jam Digital**.

---

## 4. Cara Kerja Alat (Proses Sehari-hari)

Sistem ini bekerja secara otomatis dan berulang-ulang setiap **30 menit** dengan urutan sebagai berikut:

1. **Bangun Tidur (Alarm):** Jam digital memberikan peringatan ke Otak Sistem bahwa siklus 30 menit telah tercapai dan sudah waktunya bekerja.
2. **Bertanya ke Meteran:** Otak Sistem mengirim pesan ke Meteran Listrik: *"Tolong kirimkan data tegangan, arus, dan daya listrik saat ini."*
3. **Menerjemahkan Data:** Meteran menjawab dengan kode mesin (heksadesimal). Otak Sistem lalu menerjemahkan kode tersebut menjadi angka biasa yang bisa dipahami manusia.
4. **Membungkus Paket Data:** Angka hasil terjemahan tadi digabungkan dengan informasi "Jam dan Tanggal", lalu dibungkus menjadi sebuah pesan teks internet yang sangat ringan (disebut format JSON).
5. **Mengirim ke Server PLN:** Otak Sistem memerintahkan Modem 4G untuk menyala, terhubung ke internet, dan mengirimkan pesan teks tersebut ke server pusat PLN.
6. **Kembali Siaga (Tidur):** Setelah data sukses terkirim, modem internet akan dimasukkan ke mode hemat energi (mode tidur/siaga) sampai alarm berbunyi lagi 30 menit kemudian. Hal ini bertujuan agar komponen tidak cepat panas dan awet.

---

## 5. Teknologi yang Dipakai

Proyek ini menggunakan teknologi yang modern dan andal:

* **Program di dalam Alat Gardu:** Ditulis menggunakan bahasa pemrograman standar industri (C/C++) agar alat bekerja sangat cepat dan anti-*error*.
* **Tampilan Layar untuk Petugas (Website):** Kami membuat sebuah situs web (Dashboard) agar petugas PLN bisa melihat grafik tegangan dan kelainan arus langsung dari kantor. Web ini dibuat menggunakan teknologi desain yang modern (*Next.js* dan *Tailwind CSS*) sehingga tampilannya cepat, rapi, dan mudah diakses, baik lewat layar komputer maupun *handphone*.
