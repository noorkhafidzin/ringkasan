# Website Belajar (Ringkasan dan Latihan Soal)

Versi: 0.3.0

Aplikasi web mobile-first untuk mencatat ringkasan materi (Markdown dan KaTeX) serta mengerjakan latihan soal pilihan ganda dengan pembahasan per butir. Seluruh data tersimpan secara mandiri (self-hosted) pada database SQLite lokal tanpa ketergantungan layanan eksternal.

---

## Fitur Utama

- **Autentikasi Mandiri:** Login dengan verifikasi password hash `scrypt`, sesi tersimpan dalam cookie aman (`httpOnly`, `SameSite=lax`), proteksi rute privat melalui Next.js middleware, dan pembatasan laju percobaan login (*rate limiting*).
- **Mata Kuliah dan Pelajaran:** Tambah, ubah nama, dan hapus mata kuliah dengan konfirmasi penghapusan berantai (*cascade*) untuk seluruh data terkait.
- **Ringkasan Materi:**
  - Editor Markdown dengan pratinjau langsung.
  - Dukungan penulisan rumus matematika dan kimia KaTeX (inline `$…$` dan block `$$…$$`) dari paket lokal.
  - Pilihan template materi: Ringkasan Bab, Cornell Notes, Istilah dan Definisi, serta Dokumen Kosong.
  - Import beberapa berkas Markdown sekaligus; setiap berkas menjadi satu ringkasan dengan judul dari heading atau nama berkas.
  - Tampilan baca responsif dengan penanganan tabel dan rumus panjang yang dapat digeser horizontal pada layar kecil.
- **Set Latihan dan Bank Soal:**
  - Tambah, edit, hapus, duplikat, dan atur posisi soal.
  - Atur urutan set latihan dalam satu mata kuliah; urutan yang sama dipakai di daftar latihan dan profil.
  - Pilihan ganda fleksibel (2 sampai 5 opsi), kunci jawaban, dan pembahasan Markdown.
  - Import massal dari format teks `Q: ... A) ... B) ... * Pembahasan: ...` dengan deteksi kesalahan format sebelum disimpan.
  - Import beberapa berkas soal sekaligus; setiap berkas menjadi satu set latihan dengan pratinjau jumlah soal dan masalah format per berkas.
- **SKS dan Cetak:**
  - Halaman SKS (Sistem Kebut Semalam) per mata kuliah: seluruh soal dan pembahasan dari semua set latihan dalam satu halaman baca cepat.
  - Cetak ringkasan tanpa navigasi aplikasi, siap disimpan sebagai PDF.
  - Cetak latihan dengan tiga pilihan: soal saja, soal + kunci jawaban ringkas di halaman akhir, atau soal + pembahasan lengkap.
- **Mode Latihan Mobile-First:**
  - Format satu soal per layar dengan kartu jawaban berukuran sentuh nyaman (minimal 44px).
  - Urutan soal diacak secara default (*Fisher-Yates shuffle*) dengan opsi toggle jika ingin mengerjakan sesuai urutan asli.
  - Navigator nomor soal horizontal yang menunjukkan status pengerjaan (terjawab, aktif, belum diisi).
  - Jawaban tersimpan otomatis pada `sessionStorage` sehingga data tidak hilang saat halaman termuat ulang.
  - Tombol selesai yang dapat diakses di bagian atas maupun bilah bawah pengerjaan.
  - Peringatan konfirmasi sebelum mengumpulkan jika masih ada butir soal yang belum terjawab.
- **Simulasi Ujian:**
  - Susun ujian dari beberapa set latihan dalam satu mata kuliah.
  - Pilih mata kuliah lebih dulu, lalu tentukan latihan yang diujikan.
  - Pilihan jumlah soal 30, 35, 45, atau 50 dan durasi 60, 90, atau 120 menit.
  - Soal dipilih acak dan dibagi sedapat mungkin merata antar latihan yang dipilih.
  - Timer berjalan sejak ujian dimulai, dengan peringatan visual pada 5 menit terakhir dan pengumpulan jawaban otomatis saat waktu habis.
  - Halaman hasil berisi nilai, status lulus, jumlah benar/salah/kosong, serta pembahasan lengkap setiap soal.
  - Riwayat simulasi ujian tampil di tab **Ujian** pada profil, lengkap dengan nilai, jumlah benar, durasi, dan tanggal pengerjaan.
  - Riwayat ujian dapat dihapus satu per satu atau seluruhnya dari tab **Ujian**.
- **Hasil dan Pembahasan:**
  - Skor instan dengan rekap butir benar, salah, dan kosong.
  - Halaman pembahasan per butir yang memuat kunci, jawaban terpilih, dan uraian penjelasan.
  - Urutan pembahasan konsisten dengan urutan acak yang dikerjakan pengguna saat sesi latihan.
- **Profil dan Analisis Pencapaian:**
  - Halaman profil pengguna (`/profile`) untuk mengubah nama tampilan, bio singkat, dan target belajar.
  - Fitur ganti password langsung dari antarmuka aplikasi.
  - Evaluasi kelulusan latihan dengan standar passing grade minimal 80% benar.
  - Rekap statistik: tingkat kelulusan dari set yang sudah dikerjakan, jumlah set lulus, rata-rata skor terbaru, dan total percobaan.
  - Riwayat set latihan dengan filter sudah atau belum dikerjakan serta tombol tampilkan semua agar daftar tetap ringkas.
  - Tab **Ujian** berisi rekap total simulasi, rata-rata nilai, nilai terbaik, dan riwayat ujian.
  - Tombol reset hasil latihan per materi atau reset seluruh riwayat latihan.
- **Penyimpanan dan Database:**
  - Halaman `/storage` untuk melihat ukuran database, WAL, isi setiap tabel, dan ukuran teks ringkasan.
  - Rekap gambar tersimpan di server, termasuk gambar yang sudah tersematkan dan yang belum tersematkan di ringkasan mana pun.
  - Deteksi referensi gambar yang hilang beserta ringkasan yang merujuknya.
  - Pembersihan gambar yatim dengan pratinjau dan konfirmasi sebelum dihapus.
  - Pembuatan, daftar, unduh, hapus, dan pemulihan backup langsung dari halaman penyimpanan.
  - Pemulihan dari berkas `.db` atau `.zip` yang diunggah lewat browser.
  - Informasi backup terakhir dan ruang disk server.
- **Navigasi Utama:**
  - Bilah navigasi bawah 5 menu: Ringkasan, Latihan, Ujian, Profile, dan Keluar.
  - Navigasi bawah otomatis disembunyikan saat pengguna sedang berada dalam mode pengerjaan kuis atau ujian serta pembahasan.

---

## Tech Stack

| Komponen | Spesifikasi |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions, Standalone output) + TypeScript |
| UI & Styling | Tailwind CSS v4 + @tailwindcss/typography |
| Database | SQLite (WAL mode, foreign keys ON) via `better-sqlite3` |
| ORM & Migrasi | Drizzle ORM + `drizzle-kit` |
| Validasi Data | Zod |
| Render Markdown | `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + `rehype-sanitize` |
| Ikon | `lucide-react` |
| Deployment | Docker (Alpine multi-stage) + Caddy (HTTPS otomatis) |

---

## Menjalankan di Lingkungan Lokal

### 1. Prasyarat
- Node.js versi 20 ke atas (direkomendasikan v22 atau v24)
- npm

### 2. Konfigurasi Lingkungan
Salin berkas konfigurasi lingkungan:
```bash
cp .env.example .env.local
```

Untuk mengatur password masuk pertama kali:
```bash
npm run hash-password -- "password-pilihanmu"
```
Salin keluaran perintah tersebut ke variabel `AUTH_PASSWORD_HASH` di berkas `.env.local`. Pastikan karakter `$` ditulis sebagai `\$` agar tidak terpotong oleh parser dotenv.

Password bawaan untuk pengembangan: `belajar123`.

Jika aplikasi diakses dari perangkat lain di jaringan lokal lewat HTTP (misalnya `http://192.168.1.10:3000`), tambahkan `SESSION_COOKIE_SECURE="false"` pada berkas lingkungan agar cookie sesi tetap terkirim. Untuk akses HTTPS, biarkan `true` atau tidak diisi.

### 3. Migrasi Database dan Data Awal
```bash
# Menjalankan migrasi tabel ke data/app.db
npm run db:migrate

# Mengisi data contoh awal
npm run db:seed
```

### 4. Menjalankan Server Pengembangan
```bash
npm run dev
```
Buka peramban pada alamat `http://localhost:3000`.

---

## Format Import Soal Massal

Pada halaman kelola soal suatu latihan, pilih tombol **Import** lalu masukkan teks dengan pola berikut:

```text
Q: Rumus kimia dari air adalah?
A) H2O *
B) CO2
C) NaCl
Pembahasan: Air tersusun dari dua atom hidrogen dan satu atom oksigen.

Q: Berapakah hasil dari $2^3$?
A) 6
B) 8 *
C) 9
D) 12
Pembahasan: $2^3 = 2 \times 2 \times 2 = 8$.
```

Ketentuan format:
- Setiap butir soal dipisahkan oleh minimal satu baris kosong.
- Teks soal diawali dengan label `Q:`.
- Pilihan jawaban diawali dengan `A)`, `B)`, `C)`, dan seterusnya (minimal 2 pilihan, maksimal 5 pilihan).
- Tepat satu opsi diberi tanda bintang `*` di akhir baris sebagai kunci jawaban benar.
- Baris `Pembahasan:` bersifat opsional.

---

## Deployment Produksi

### 1. Docker Compose
Gunakan berkas `docker-compose.yml` berikut di server:

```yaml
services:
  app:
    image: ghcr.io/noorkhafidzin/ringkasan:latest
    restart: unless-stopped
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
      - ./backups:/app/backups
    environment:
      - AUTH_PASSWORD_HASH=${AUTH_PASSWORD_HASH}
      - SESSION_SECRET=${SESSION_SECRET}
      - APP_URL=${APP_URL:-http://localhost:3000}
      - DATABASE_PATH=/app/data/app.db
    env_file:
      - .env
```

Salin `.env.example` menjadi `.env` di direktori yang sama dan isi nilainya. Jika image berada di GHCR privat, lakukan autentikasi sekali menggunakan Personal Access Token yang memiliki hak baca paket:

```bash
echo TOKEN_KAMU | docker login ghcr.io -u USERNAME_GITHUB --password-stdin
```

### 2. Menjalankan di Server
Jika server diakses lewat HTTP di jaringan lokal (bukan HTTPS), pastikan berkas `.env` memuat:

```bash
SESSION_COOKIE_SECURE="false"
```

Tanpa variabel ini, browser tidak akan mengirim cookie sesi dan login akan gagal. Untuk akses publik melalui HTTPS, biarkan `true` atau tidak diisi.

Tarik image terbaru dan jalankan kontainer:
```bash
docker compose pull
docker compose up -d
```

Aplikasi berjalan pada port `3000` dengan volume persisten:
- `./data`: menyimpan berkas database SQLite (`app.db`).
- `./uploads`: menyimpan berkas lampiran materi.
- `./backups`: menyimpan berkas backup database dan gambar.

Container berjalan sebagai pengguna non-root dengan UID `1001`. Pada server Linux, pastikan ketiga folder tersebut dapat ditulis oleh UID tersebut. Jika muncul galat `EACCES: permission denied` saat membuat backup, sesuaikan kepemilikan folder:

```bash
mkdir -p data uploads backups
sudo chown -R 1001:1001 data uploads backups
```

### 3. Reverse Proxy dengan Caddy
Gunakan konfigurasi berikut pada berkas `Caddyfile`:
```caddy
domain-kamu.com {
  reverse_proxy localhost:3000
}
```

---

## Prosedur Pencadangan dan Pemulihan Data

### Backup
Backup dapat dibuat dari halaman **Penyimpanan dan Database** melalui tombol **Buat backup**. Setiap backup lengkap disimpan sebagai subfolder di `backups/` dengan isi `app.db`, folder `uploads/`, dan `manifest.json`. Daftar backup pada halaman tersebut dapat dipakai untuk mengunduh, menghapus, atau memulihkan data tanpa terminal. Backup lengkap diunduh sebagai arsip `.zip`, sedangkan berkas `.db` lama diunduh apa adanya.

Pencadangan juga dapat dijalankan dari terminal:
```bash
npm run backup
```
Skrip ini memanfaatkan perintah SQLite `VACUUM INTO` untuk menghasilkan snapshot konsisten dari basis data yang sedang aktif. Berkas disimpan di direktori `backups/app-YYYY-MM-DDTHH-mm-ss.db`. Aplikasi mempertahankan tujuh backup terbaru, baik backup lengkap maupun berkas `.db` lama.

Contoh cron harian pada pukul 02.00 dini hari:
```cron
0 2 * * * cd /path/to/app && npm run backup >> /var/log/app-backup.log 2>&1
```

### Restore
Pemulihan dari aplikasi:
1. Buka **Penyimpanan dan Database** dari tab **Akun** di profil.
2. Pilih backup pada bagian **Daftar backup**, lalu tekan **Pulihkan**. Konfirmasi pada dialog.
3. Alternatifnya, tekan **Pulihkan file** dan pilih berkas `.db` atau `.zip` dari perangkat.

Berkas `.db` hanya memulihkan database. Arsip `.zip` memulihkan database sekaligus gambar. Database dan gambar saat ini akan diganti dengan isi backup setelah konfirmasi.

Pemulihan manual untuk berkas `.db`:
1. Hentikan aplikasi: `docker compose down` (atau matikan proses node).
2. Salin berkas backup ke lokasi aktif:
   ```bash
   cp backups/app-2026-11-30T....db data/app.db
   ```
3. Nyalakan kembali aplikasi: `docker compose up -d`.

---

## Struktur Rute Aplikasi

| Rute | Fungsi |
|---|---|
| `/login` | Halaman masuk aplikasi |
| `/` | Beranda daftar mata kuliah dan materi |
| `/s/[subjectId]` | Halaman detail mata kuliah (Tab Ringkasan dan Latihan) |
| `/s/[subjectId]/summary/new` | Pembuatan ringkasan baru dengan pilihan template |
| `/summary/[id]` | Tampilan baca ringkasan materi |
| `/summary/[id]/edit` | Editor Markdown ringkasan materi |
| `/quizzes` | Direktori lengkap seluruh set latihan soal |
| `/quiz/[id]` | Halaman persiapan latihan, riwayat skor, dan toggle acak soal |
| `/quiz/[id]/edit` | Editor daftar soal dan formulir import massal |
| `/quiz/[id]/play` | Mode interaktif pengerjaan latihan soal |
| `/attempt/[id]` | Rekap skor hasil pengerjaan kuis |
| `/attempt/[id]/review/[no]` | Pembahasan detail per butir soal |
| `/profile` | Profil akun, ganti password, dan analisis pencapaian latihan |
