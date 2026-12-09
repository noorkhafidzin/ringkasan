# Catatan Perubahan (Changelog)

Semua perubahan tercatat pada dokumen ini. Format penulisan mengacu pada prinsip Keep a Changelog.

## [0.4.1] - 2026-12-09

Perbaikan tampilan tabel, daftar isi SKS, opsi soal, dan filter mata kuliah.

### Ditambahkan
- Daftar latihan pada halaman SKS untuk melompat ke tiap set latihan. Daftar hanya memuat judul set, tanpa nomor soal.

### Diperbaiki
- Teks sel tabel tidak lagi menempel ke tepi kiri kartu tabel.
- Kotak soal di latihan dan ujian tidak lagi memunculkan bilah gulir kecil yang menggeser teks.
- Teks opsi latihan dan ujian sejajar dengan huruf pilihan saat opsi lebih dari satu baris.
- Target sentuh pemilih soal dan tombol navigasi latihan serta ujian diperbesar menjadi 44px.
- Deretan filter mata kuliah pada daftar latihan, simulasi ujian, dan profil kini membungkus ke baris berikutnya di layar lebar, sehingga semua filter terlihat tanpa perlu menggulir horizontal.

## [0.4.0] - 2026-12-08

Pencadangan dan pemulihan langsung dari halaman Penyimpanan dan Database.

### Ditambahkan
- Tombol **Buat backup** di halaman Penyimpanan dan Database untuk membuat snapshot database dan gambar tanpa menjalankan perintah terminal.
- Daftar backup berisi waktu pembuatan, ukuran, dan jumlah gambar, dengan tombol **Pulihkan** pada setiap entri.
- Dialog konfirmasi pemulihan yang menjelaskan bahwa data saat ini akan diganti dan menyarankan membuat backup terbaru terlebih dahulu.
- Dukungan pemulihan untuk backup folder lengkap (database dan gambar) maupun berkas `.db` lama dari `npm run backup`.
- Validasi integritas database, kecocokan struktur tabel, dan pemeriksaan relasi sebelum data backup dipakai.
- Penggantian gambar yang aman: gambar lama dipulihkan kembali jika pemulihan database gagal.
- Tombol **Unduh** pada setiap backup untuk menyimpan berkas `.db` atau arsip `.zip` berisi database dan gambar ke perangkat.
- Tombol **Hapus** pada setiap backup dengan dialog konfirmasi, tanpa mengubah data aplikasi yang sedang aktif.
- Tombol **Pulihkan file** untuk memulihkan backup dari berkas `.db` atau `.zip` yang diunggah langsung lewat browser.
- Pemulihan dari arsip ZIP memulihkan database sekaligus gambar, sedangkan berkas `.db` hanya memulihkan database.

### Diubah
- Folder `backups/` kini menyimpan backup lengkap sebagai subfolder berisi `app.db`, `uploads/`, dan `manifest.json`, sementara berkas `.db` lama tetap dikenali.
- Daftar backup otomatis dibatasi tujuh salinan terbaru, sama seperti skrip `npm run backup`.
- Setiap baris backup kini memiliki aksi unduh, pulihkan, dan hapus.
- Folder `backups/` dipasang sebagai volume Docker agar backup tetap ada saat container dibuat ulang.
- Image Docker kini menyiapkan `/app/backups` dengan izin tulis untuk pengguna aplikasi, dan pesan galat menyebutkan folder yang perlu diperiksa saat izin ditolak.

## [0.3.0] - 2026-12-07

Simulasi ujian dengan waktu terbatas, riwayat yang dapat dihapus, serta halaman penyimpanan dan pembersihan gambar yatim.

### Ditambahkan
- Halaman **Simulasi Ujian** (`/exam`) untuk menyusun ujian dari beberapa set latihan pada satu mata kuliah.
- Pilihan jumlah soal 30, 35, 45, atau 50, serta durasi 60, 90, atau 120 menit.
- Pemilihan mata kuliah lebih dulu, lalu memilih latihan sumber di dalamnya, dengan pratinjau jumlah soal tersedia dan perkiraan pembagian soal tiap latihan.
- Pemilihan soal acak yang dibagi sedapat mungkin merata antar latihan terpilih; latihan yang soalnya lebih sedikit tetap menyumbang seluruh soalnya, lalu kekurangannya diisi dari latihan lain.
- Timer ujian yang berjalan sejak ujian dimulai, berubah merah pada 5 menit terakhir, dan mengumpulkan jawaban otomatis saat waktu habis.
- Halaman hasil dengan nilai, status lulus, jumlah benar/salah/kosong, daftar latihan yang diujikan, dan daftar soal.
- Pembahasan lengkap simulasi ujian dengan kunci jawaban, jawaban terpilih, dan uraian penjelasan.
- Tab **Ujian** di profil berisi total ujian, rata-rata nilai, nilai terbaik, dan riwayat setiap simulasi ujian.
- Hapus riwayat simulasi ujian satu per satu atau seluruh riwayat dari tab **Ujian**.
- Menu **Ujian** pada sidebar desktop dan navigasi bawah mobile.
- Halaman **Penyimpanan dan Database** (`/storage`) berisi ukuran file database, WAL, dan shared memory, jumlah data setiap tabel, serta ukuran teks ringkasan.
- Rincian gambar yang tersimpan di server: total berkas, ukuran, jumlah yang tersematkan di ringkasan, dan jumlah yang tidak tersematkan.
- Deteksi gambar yatim, yaitu berkas di folder uploads yang tidak dirujuk ringkasan mana pun, lengkap dengan pratinjau dan tombol hapus untuk membersihkannya.
- Deteksi referensi gambar yang hilang dari server beserta judul ringkasan yang masih merujuknya.
- Informasi jumlah dan ukuran backup terakhir serta ruang disk server yang tersedia.
- Tautan **Penyimpanan dan Database** pada tab **Akun** di profil.

### Diubah
- Navigasi utama kini memuat Ringkasan, Latihan, Ujian, Profile, dan Keluar.
- Satu simulasi ujian hanya memakai latihan dari satu mata kuliah; memilih mata kuliah lain mengosongkan pilihan latihan sebelumnya.
- Halaman pengerjaan ujian dan pembahasan ujian memakai mode layar penuh seperti latihan, tanpa sidebar dan navigasi bawah.
- Schema database bertambah tabel `exam_attempts` untuk menyimpan latihan terpilih, urutan soal, jawaban, nilai, dan waktu ujian.

## [0.2.2] - 2026-12-06

Perbaikan gambar ringkasan yang tidak muncul dan daftar isi yang kosong di produksi.

### Diperbaiki
- Route `GET /api/uploads/[file]` tidak pernah ikut terkirim ke image Docker karena pola `uploads/` pada `.gitignore` juga mengabaikan folder sumber `src/app/api/uploads/`. Semua gambar ringkasan yang diunggah kini tampil kembali. Pola ignore diubah menjadi `/uploads/` dan `/data/` agar hanya folder runtime di akar proyek yang diabaikan.
- Daftar isi kosong untuk ringkasan yang isinya memakai line ending CRLF. `parseHeadings` kini menormalkan `\r\n` dan `\r` menjadi `\n` sebelum membaca heading, sehingga tombol daftar isi dan rail desktop muncul lagi.

## [0.2.1] - 2026-12-05

SKS, cetak ringkasan dan latihan, serta import banyak berkas sekaligus.

### Ditambahkan
- Halaman SKS (Sistem Kebut Semalam) per mata kuliah yang menggabungkan seluruh soal dan pembahasan dari semua set latihan, lengkap dengan penanda kunci jawaban.
- Cetak ringkasan materi dalam tampilan bersih tanpa navigasi aplikasi, siap disimpan sebagai PDF.
- Cetak latihan dengan tiga mode: soal saja, soal + kunci jawaban ringkas di halaman akhir, serta soal + pembahasan lengkap.
- Tombol cetak pada halaman ringkasan, halaman latihan, dan halaman SKS.
- Upload beberapa berkas sekaligus pada import ringkasan dan set latihan. Setiap berkas menjadi satu ringkasan atau satu set latihan, dengan judul per berkas yang dapat diubah sebelum diimpor.
- Pratinjau per berkas pada import set latihan: jumlah soal valid, jumlah masalah format, dan peringatan untuk berkas tanpa soal valid.
- Pengurutan ulang set latihan pada halaman mata kuliah, memakai tombol panah yang sama dengan pengurutan ringkasan. Urutan tersimpan di kolom `quizzes.position` dan dipakai di halaman mata kuliah, daftar latihan, serta profil.
- Filter status pengerjaan pada riwayat set latihan di profil: semua, sudah dikerjakan, dan belum dikerjakan.
- Tombol tampilkan semua dan ringkas daftar pada riwayat latihan profil agar halaman tidak memanjang saat set latihan banyak.

### Diubah
- Tingkat kelulusan profil dihitung dari set latihan yang sudah dikerjakan, bukan seluruh set. Label statistik kini menyebut jumlah set yang dikerjakan dan jumlah set yang belum dikerjakan.
- Judul ringkasan dan set latihan yang panjang tanpa spasi (misalnya memakai garis bawah) dibuat membungkus maksimal dua baris agar tidak menembus kartu.
- Tombol daftar isi mengambang tetap tampil di bawah 1280px dan rail daftar isi tetap dipakai mulai 1280px. Tombol daftar isi dan kembali ke atas kini punya cincin fokus keyboard.

## [0.2.0] - 2026-12-04

Tampilan desktop, mode gelap, dan penyempurnaan alur baca serta pembahasan.

### Ditambahkan
- App shell desktop dengan sidebar tetap berisi Ringkasan, Latihan, Profile, dan Keluar, tampil mulai 768px.
- Rail daftar isi di sisi kanan halaman baca pada 1280px ke atas, lengkap dengan penanda heading aktif dan tombol kembali ke atas.
- Panel kanan permanen pada halaman pengerjaan quiz dan pembahasan berisi grid nomor, progress atau status jawaban, dan aksi navigasi.
- Mode gelap dengan toggle di halaman Profil dan preferensi tersimpan di browser.
- Halaman pembahasan kontinu dengan navigasi sebelumnya/berikutnya, menggantikan tampilan per butir.
- Pengurutan ulang ringkasan dalam satu mata kuliah, filter pada daftar mata kuliah, serta navigasi antarringkasan.
- Ikon aplikasi dan favicon SVG khusus, termasuk manifest web app.
- Skeleton loading pada halaman baca dan bilah progress baca yang mengikuti scroll.

### Diubah
- Kontainer halaman melebar di desktop: reader `max-w-5xl`, halaman hasil `max-w-2xl`, dan form atau editor `max-w-3xl`.
- Daftar mata kuliah menjadi dua kolom di 1024px ke atas dan kartu metrik profil menjadi empat kolom.
- Bilah navigasi bawah hanya tampil di mobile; desktop memakai sidebar.
- Judul top bar disejajarkan dengan kontainer konten dan label jumlah di beranda menjadi "N Ringkasan".
- Markdown ringkasan dan soal dirender di server agar halaman lebih ringan dan tidak memicu re-render saat scroll.
- Berkas gambar ringkasan disajikan dengan cache privat.

### Diperbaiki
- Hydration mismatch pada halaman quiz yang menghapus kelas dark mode saat halaman dimuat langsung; pemulihan `sessionStorage` dipindah ke layout effect.
- Penanda heading dan soal aktif yang basi saat halaman mencapai dasar, diganti pelacak scroll berbasis `requestAnimationFrame`.
- Elemen `<main>` bersarang pada halaman quiz diganti `<div>`.
- Overflow horizontal pada kanvas dijaga lewat `overflow-x: clip` tanpa merusak elemen sticky.

## [0.1.1] - 2026-11-30

Dukungan gambar pada ringkasan materi.

### Ditambahkan
- Penyisipan gambar lokal ke ringkasan melalui tombol **Sisip Gambar**, drag and drop, dan paste dari clipboard.
- Pratinjau gambar di editor memakai URL sementara browser dengan token `upload:N`; halaman baca memakai URL privat `/api/uploads/...`.
- Penyajian berkas melalui route `GET /api/uploads/[file]` yang terlindung sesi, aman dari path traversal, dan mengirim header cache privat.
- Validasi PNG, JPG, dan WebP maksimal 2 MB serta maksimal 10 gambar per ringkasan, dengan alt text otomatis dari nama berkas.
- Pembersihan otomatis gambar saat referensi dihapus dari ringkasan atau saat ringkasan dihapus.
- Unit test untuk parser token, escape alt text, dan ekstraksi nama berkas.

### Diubah
- Batas body Server Actions dinaikkan menjadi 24 MB untuk menampung 10 gambar berukuran maksimal 2 MB.
- Tombol tab dan alat sisip gambar pada editor memakai target sentuh minimal 44px.
- Nilai versi proyek disesuaikan menjadi 0.1.1 pada `package.json`, `package-lock.json`, dan `README.md`.

## [0.1.0] - 2026-11-30

Rilis perdana aplikasi belajar mobile-first untuk ringkasan materi dan latihan soal mandiri (self-hosted).

### Ditambahkan
- Modul autentikasi satu pengguna dengan hash password `scrypt`, sesi cookie `httpOnly`, proteksi middleware, dan pembatasan laju percobaan login.
- Manajemen mata kuliah atau mata pelajaran dengan dukungan penghapusan berantai (*cascade delete*).
- Editor ringkasan materi berbasis Markdown dan rumus matematika/kimia KaTeX, dilengkapi template bawaan (*Ringkasan Bab*, *Cornell Notes*, *Istilah dan Definisi*, dan *Kosong*).
- Manajemen set latihan dan butir soal pilihan ganda (2 sampai 5 opsi), kunci jawaban, dan pembahasan Markdown.
- Fitur import soal massal dari teks dengan validasi format dan pratinjau error.
- Mode pengerjaan kuis mobile-first satu soal per layar, penyimpanan progres di `sessionStorage`, dan konfirmasi jika ada soal kosong.
- Pengacakan urutan soal secara default (*Fisher-Yates shuffle*) dengan toggle opsional sebelum mulai latihan.
- Preservasi urutan soal acak ke basis data (`attempts.question_order`) agar urutan soal pada halaman hasil dan pembahasan per butir tetap konsisten.
- Halaman profil pengguna (`/profile`) dengan fitur edit profil singkat (nama tampilan, bio, target belajar) dan ganti password.
- Analisis pencapaian hasil latihan dengan kriteria kelulusan minimal 80% benar, metrik tingkat kelulusan, rata-rata skor, dan total percobaan.
- Tombol reset riwayat hasil latihan per set latihan dan opsi reset seluruh riwayat latihan.
- Bilah navigasi bawah 4 menu: Ringkasan, Latihan, Profile, dan Keluar.
- Navigator nomor soal horizontal dan tombol penyelesaian kuis yang selalu dapat diakses saat mengerjakan soal.
- Script pencadangan database mandiri (`scripts/backup.mjs`) menggunakan perintah `VACUUM INTO` SQLite.

### Diubah
- Paket style KaTeX beralih dari tautan CDN eksternal ke bundel lokal (`katex/dist/katex.min.css`) untuk operasional luring dan self-hosted penuh.
- Bilah navigasi bawah otomatis disembunyikan saat pengguna berada di halaman pengerjaan kuis (`/quiz/[id]/play`) agar tidak menghalangi tombol navigasi ujian.
- Nilai versi proyek disesuaikan menjadi 0.1.0 pada konfigurasi `package.json`.

### Diperbaiki
- Perbaikan rendering rumus matematika KaTeX pada teks soal, pilihan ganda, dan pembahasan agar tidak lagi muncul sebagai teks mentah.
- Perbaikan tombol penyelesaian kuis yang sebelumnya terhalang navigasi utama aplikasi.
