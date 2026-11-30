# PRD: Website Belajar (Ringkasan & Latihan Soal)

Versi 0.1 · Status: Diimplementasikan (MVP) · Skema: self-hosted, mobile-first, pemakaian pribadi

## 1. Ringkasan

Website belajar mobile-first untuk mengelola beberapa mata kuliah atau mata pelajaran, mencatat ringkasan materi (Markdown dan KaTeX), serta berlatih soal pilihan ganda. Setiap sesi latihan dilengkapi evaluasi pencapaian (passing grade 80%), pembahasan per butir, dan penyimpanan riwayat hasil. Seluruh data berada di server mandiri tanpa ketergantungan pada layanan pihak ketiga.

## 2. Tujuan dan Non-Tujuan

**Tujuan**

- Menyimpan mata kuliah dengan ringkasan materi dan set latihan soal.
- Membantu pencatatan cepat melalui template ringkasan dan import soal massal.
- Memberikan pengalaman pengerjaan latihan yang nyaman di layar ponsel, didukung pengacakan soal dan pembahasan detail.
- Menyediakan analisis pencapaian hasil belajar dengan standar kelulusan passing grade 80%.
- Menyimpan seluruh data di server lokal dengan pencadangan terstruktur.

**Non-Tujuan (Versi 0.1)**

- Multi-user publik atau registrasi terbuka.
- Penilaian otomatis untuk soal esai panjang.
- Algoritma pengulangan berjarak (spaced repetition) kompleks.
- Aplikasi native Android atau iOS.

## 3. Pengguna

Satu pengguna utama (pemilik) yang belajar lewat HP dan laptop. Login sederhana cukup untuk membatasi akses. Struktur data dibuat agar bisa dikembangkan ke multi-user nanti.

## 4. Ruang Lingkup

### MVP (wajib)

- Login satu pengguna.
- CRUD matkul/mapel.
- CRUD ringkasan dengan editor Markdown, pratinjau, dan template.
- CRUD set latihan dan soal pilihan ganda.
- Import soal massal dari teks.
- Mode mengerjakan, hasil, dan pembahasan per butir.
- Riwayat percobaan.

### Setelah MVP (opsional)

- Pencarian, dark mode, PWA/offline.
- Soal benar/salah dan isian singkat (kolom `type`).
- Acak urutan soal dan opsi, timer.
- Duplikat set soal, tag ringkasan.

## 5. Kebutuhan Fungsional

### 5.1 Autentikasi

- **F-01** Pengguna login dengan password; sesi disimpan di cookie httpOnly.
- **F-02** Semua halaman dan API selain halaman login wajib terautentikasi.
- **F-03** Password diatur lewat environment variable (hash), bukan hardcode.

### 5.2 Matkul/Mapel

- **F-10** Tambah, ubah nama, dan hapus matkul.
- **F-11** Hapus matkul menghapus ringkasan, set soal, dan percobaan di dalamnya (cascade) dengan dialog konfirmasi.
- **F-12** Halaman matkul menampilkan dua tab: Ringkasan dan Latihan.

### 5.3 Ringkasan

- **F-20** Tambah, ubah, hapus ringkasan di bawah satu matkul.
- **F-21** Editor Markdown dengan pratinjau; mendukung rumus (KaTeX, termasuk `mhchem` untuk kimia), tabel, dan gambar.
- **F-22** Saat membuat ringkasan baru, pengguna memilih template (lihat bagian 8); isi template dimasukkan ke editor dan bebas diubah.
- **F-23** Halaman baca ringkasan nyaman di layar kecil (tipografi jelas, tabel dapat digulir horizontal).

### 5.4 Set Latihan dan Soal

- **F-30** Tambah, ubah, hapus set latihan di bawah satu matkul.
- **F-31** Tambah, ubah, hapus, dan urutkan soal dalam satu set.
- **F-32** Soal terdiri dari teks soal (Markdown), 2 sampai 5 opsi, satu kunci jawaban, dan pembahasan (Markdown).
- **F-33** Import massal: tempel teks dengan format tertentu (bagian 9), tampilkan pratinjau hasil parsing dan daftar error per soal, lalu simpan.
- **F-34** Duplikat soal dalam set (mempercepat pembuatan soal serupa).

### 5.5 Mengerjakan Latihan

- **F-40** Satu soal per layar, dengan progress (mis. 3/20), tombol Sebelumnya/Berikutnya, dan penanda soal belum dijawab.
- **F-41** Jawaban sementara disimpan di state klien sehingga refresh tidak menghilangkan progres (sessionStorage).
- **F-42** Tombol Selesai menampilkan konfirmasi jika masih ada soal kosong.
- **F-43** Skor dihitung di server saat submit, lalu percobaan disimpan.

### 5.6 Hasil dan Pembahasan

- **F-50** Halaman hasil: skor, jumlah benar/salah/kosong, dan daftar semua butir dengan status.
- **F-51** Halaman pembahasan per butir: soal, jawaban pengguna, kunci jawaban, dan pembahasan.
- **F-52** Navigasi antar butir pembahasan (Sebelumnya/Berikutnya) dan kembali ke daftar hasil.
- **F-53** Riwayat percobaan per set (tanggal dan skor) dengan akses ke hasil dan pembahasan lama.

## 6. Kebutuhan Non-Fungsional

- **Mobile-first**: nyaman di layar 360px ke atas; target sentuh minimal 44px; navigasi bawah (bottom nav) di HP.
- **Performa**: halaman utama termuat di bawah 2 detik pada koneksi 4G; data kecil sehingga tanpa pagination rumit.
- **Keamanan**: HTTPS, cookie httpOnly dan SameSite, validasi input di server (Zod), sanitasi render Markdown, validasi tipe dan ukuran upload.
- **Self-hosted**: tanpa layanan pihak ketiga untuk data, auth, atau storage.
- **Backup**: salinan file database dan folder uploads secara terjadwal, dengan prosedur restore yang teruji.
- **Aksesibilitas dasar**: kontras cukup, label form, navigasi keyboard.

## 7. Tech Stack

| Lapisan | Pilihan |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Database | SQLite (file tunggal) |
| ORM dan migrasi | Drizzle ORM + drizzle-kit |
| Validasi | Zod |
| Form | React Hook Form |
| Editor | Textarea/CodeMirror Markdown + pratinjau |
| Render | react-markdown + remark-math + rehype-katex (+ mhchem) |
| Auth | Login satu user, sesi cookie (Better Auth atau implementasi minimal) |
| Deploy | Docker satu container + Caddy (HTTPS otomatis) |

## 8. Template Ringkasan

Disimpan sebagai konstanta di kode (tanpa tabel), berisi string Markdown awal.

- **Ringkasan Bab**: Tujuan, Konsep Kunci, Rumus, Contoh, Kesimpulan.
- **Cornell Notes**: Cue, Notes, Summary.
- **Istilah dan Definisi**: tabel dua kolom.
- **Kosong**: tanpa struktur.

## 9. Format Import Soal

Setiap soal dipisahkan baris kosong. Opsi benar ditandai tanda bintang di akhir.

```
Q: Rumus kimia air?
A) H2O *
B) CO2
C) NaCl
Pembahasan: Air tersusun dari 2 atom H dan 1 atom O.
```

**Aturan parser**

- Awalan `Q:` menandai soal; `A)`, `B)`, dan seterusnya menandai opsi; `Pembahasan:` opsional dan boleh multi-baris.
- Tepat satu opsi bertanda `*`; selain itu soal ditandai error.
- Hasil ditampilkan sebagai pratinjau; hanya soal valid yang disimpan, atau pengguna memperbaiki dulu.

## 10. Model Data

Enam tabel SQLite dalam skema database. Opsi jawaban disimpan sebagai JSON di tabel pertanyaan.

| Tabel | Kolom utama |
| --- | --- |
| subjects | id, name, created\_at |
| summaries | id, subject\_id, title, content (Markdown), created\_at |
| quizzes | id, subject\_id, title, created\_at |
| questions | id, quiz\_id, position, body, options (JSON string\[\]), answer\_index, explanation |
| attempts | id, quiz\_id, answers (JSON), score, question\_order (JSON string\[\]), created\_at |
| user_settings | id, display_name, bio, study_target, password_hash, updated_at |

**Aturan**

- Semua relasi anak memakai `ON DELETE CASCADE`.
- Skor dihitung secara proporsional: jumlah jawaban benar dibagi total soal, dikali 100, lalu dibulatkan.
- Kriteria kelulusan latihan mengacu pada passing grade minimal 80% benar.
- Jika urutan soal diacak saat pengerjaan, susunan urutan disimpan pada kolom `question_order` agar nomor soal pada halaman hasil dan pembahasan tetap sama persis dengan yang dikerjakan pengguna.

## 11. Struktur Halaman dan Route

| Route | Fungsi |
| --- | --- |
| `/login` | Halaman masuk |
| `/` | Beranda daftar mata kuliah dan materi |
| `/s/[subjectId]` | Detail mata kuliah: tab Ringkasan dan Latihan |
| `/s/[subjectId]/summary/new` | Pilih template, buat ringkasan baru |
| `/summary/[id]` | Baca ringkasan materi |
| `/summary/[id]/edit` | Edit ringkasan materi |
| `/quizzes` | Direktori lengkap semua set latihan soal |
| `/quiz/[id]` | Detail set latihan: daftar soal, riwayat skor, toggle acak soal, dan tombol Mulai |
| `/quiz/[id]/edit` | Kelola soal dan import massal |
| `/quiz/[id]/play` | Mode pengerjaan kuis interaktif |
| `/attempt/[id]` | Hasil percobaan dan rincian skor |
| `/attempt/[id]/review/[no]` | Pembahasan detail per butir soal |
| `/profile` | Profil pengguna, ganti password, dan analisis pencapaian latihan |

## 12. Alur Pengguna Utama

1. **Membuat materi**: Beranda -> tambah matkul -> tab Ringkasan -> pilih template -> tulis materi -> simpan.
2. **Membuat soal**: tab Latihan -> tambah set latihan -> tempel soal (import massal) -> periksa pratinjau -> simpan.
3. **Berlatih**: buka set latihan -> tentukan opsi acak soal -> Mulai Latihan -> jawab soal -> Selesaikan Latihan -> lihat skor dan evaluasi passing grade.
4. **Mengulas**: dari halaman hasil latihan, buka pembahasan per butir -> telusuri penjelasan satu per satu.
5. **Mengevaluasi**: buka menu Profile -> periksa tingkat kelulusan dan rata-rata skor -> reset riwayat latihan jika ingin mengulang dari awal.

## 13. Panduan UI Mobile

- Bilah navigasi bawah 4 menu: Ringkasan, Latihan, Profile, dan Keluar.
- Navigasi bawah otomatis disembunyikan saat kuis berlangsung untuk mencegah gangguan dan menjaga keterlihatan tombol aksi ujian.
- Tombol aksi memenuhi kriteria target sentuh minimal 44px x 44px.
- Form dan editor memakai tata letak penuh pada ponsel.
- Kartu opsi jawaban berukuran proporsional dan mudah ditekan.
- Tabel dan rumus KaTeX panjang dapat digulir horizontal secara mandiri.

## 14. Deployment dan Operasional

- Satu container Next.js (`output: "standalone"`) dengan volume untuk file `.db` dan folder `uploads`.
- Caddy sebagai reverse proxy dan penerbit sertifikat HTTPS.
- Backup harian lewat cron: salin file database (gunakan perintah backup SQLite agar konsisten) dan folder uploads ke disk lain atau offsite; uji restore berkala.
- Variabel lingkungan: password hash, secret sesi, URL aplikasi.
- Perbarui image dan dependensi secara rutin.

## 15. Milestone

| Tahap | Cakupan | Hasil |
| --- | --- | --- |
| 1. Fondasi | Setup proyek, skema, migrasi, login, layout mobile | Aplikasi kosong yang bisa login |
| 2. Materi | CRUD matkul, ringkasan, editor, template, KaTeX | Bisa menyimpan dan membaca ringkasan |
| 3. Soal | CRUD set dan soal, import massal | Bank soal terisi |
| 4. Latihan | Mode kerjakan, skor, hasil | Bisa berlatih |
| 5. Pembahasan | Review per butir, riwayat percobaan | Fitur inti lengkap |
| 6. Rilis | Docker, Caddy, backup, uji di HP | Berjalan di server sendiri |

## 16. Kriteria Penerimaan MVP

- Pengguna dapat membuat 2 matkul, masing-masing dengan minimal 1 ringkasan dan 1 set berisi 10 soal.
- Import 20 soal dari teks berhasil, dan soal tidak valid ditandai jelas.
- Satu percobaan penuh di HP (layar 360px) dapat diselesaikan tanpa scroll horizontal atau elemen terpotong.
- Halaman hasil menampilkan skor benar, dan setiap butir memiliki halaman pembahasan dengan kunci serta penjelasan.
- Menghapus matkul menghapus seluruh data turunannya.
- Setelah restore dari backup, seluruh data kembali utuh.

## 17. Risiko dan Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Data hilang karena kerusakan disk | Backup terjadwal ke lokasi terpisah, uji restore |
| Format import rawan salah ketik | Pratinjau parsing dan pesan error per soal |
| Riwayat rusak saat soal diedit | Tandai soal terhapus; opsi lanjutan: simpan snapshot soal di attempt |
| XSS dari Markdown | Sanitasi render, nonaktifkan HTML mentah |
| SQLite terkunci saat akses bersamaan | Mode WAL; tidak masalah untuk satu pengguna |

## 18. Pertanyaan Terbuka

- Apakah perlu mode ujian (timer, tanpa melihat kunci sampai selesai)?
- Apakah soal perlu gambar (diagram, struktur molekul)? Jika ya, aktifkan upload gambar di MVP.
- Apakah akan dibuka untuk lebih dari satu pengguna dalam waktu dekat?
