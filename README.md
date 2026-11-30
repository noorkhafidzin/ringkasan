# Website Belajar (Ringkasan & Latihan Soal)

Aplikasi mobile-first untuk menyimpan matkul/mapel, ringkasan materi (Markdown + rumus KaTeX), serta set latihan soal pilihan ganda dengan pembahasan per butir dan rekap jawaban. Dirancang *self-hosted*, cepat, dan tanpa dependensi pihak ketiga.

Dibuat sesuai dokumen spesifikasi: `PRD Website Belajar (Ringkasan & Latihan Soal).md`.

---

## ✨ Fitur Utama

- 🔐 **Autentikasi Aman:** Login password tunggal dengan hash scrypt, sesi cookie `httpOnly` + `SameSite=lax`, pembatasan laju percobaan (rate limiting).
- 📚 **CRUD Matkul/Mapel:** Tambah, ubah nama, dan hapus matkul dengan konfirmasi penghapusan bertingkat (*cascade*).
- 📝 **Ringkasan Materi:**
  - Editor Markdown dengan pratinjau langsung.
  - Dukungan rumus matematika dan kimia via **KaTeX** (inline `$…$` dan block `$$…$$`).
  - Template bawaan: *Ringkasan Bab*, *Cornell Notes*, *Istilah & Definisi*, dan *Kosong*.
  - Tampilan baca dioptimalkan untuk mobile (tabel & rumus dapat digeser horizontal).
- 🎯 **Set Latihan & Bank Soal:**
  - Tambah, edit, hapus, duplikat, dan urutkan soal.
  - Mendukung 2–5 pilihan jawaban per butir, kunci jawaban, dan pembahasan Markdown.
  - **Import Massal:** Tempel teks berformat `Q: ... A) ... B) ... * Pembahasan: ...` dengan pratinjau error.
- 📱 **Mode Mengerjakan (Mobile-first):**
  - Satu soal per layar dengan kartu pilihan ukuran besar (target sentuh > 44px).
  - Progres navigasi nomor soal di bagian atas.
  - Jawaban tersimpan otomatis di `sessionStorage` (tahan refresh).
  - Dialog konfirmasi jika masih ada soal yang belum dijawab saat tombol *Selesai* ditekan.
- 📊 **Hasil & Pembahasan:**
  - Halaman skor dengan rincian benar / salah / kosong.
  - Pembahasan per butir dengan kunci, jawaban pengguna, navigasi Sebelumnya/Berikutnya, dan penjelasan lengkap.
  - Riwayat percobaan tersimpan dan dapat dibuka kembali kapan saja.

---

## 🛠️ Tech Stack

| Komponen | Pilihan |
|---|---|
| **Framework** | Next.js 15 (App Router, Server Actions, Standalone) + TypeScript |
| **Styling** | Tailwind CSS v4 + @tailwindcss/typography |
| **Database** | SQLite (WAL mode, foreign keys ON) via `better-sqlite3` |
| **ORM & Migrasi** | Drizzle ORM + `drizzle-kit` |
| **Validasi** | Zod |
| **Render Konten** | `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + `rehype-sanitize` |
| **Ikon** | `lucide-react` |
| **Deploy** | Docker (Alpine multi-stage, non-root user) + Caddy |

---

## 🚀 Memulai (Pengembangan Lokal)

### 1. Prasyarat
- Node.js 20+ (diuji pada v24)
- npm

### 2. Salin Pengaturan Lingkungan
```bash
cp .env.example .env.local
```

Untuk mengubah password masuk, buat hash baru:
```bash
npm run hash-password -- "password-baru-kamu"
```
Lalu tempel hasilnya ke variabel `AUTH_PASSWORD_HASH` di file `.env.local`.

*Default password untuk pengembangan:* `belajar123`

### 3. Terapkan Skema Database & Isi Data Contoh
```bash
# Migrasi tabel ke data/app.db
npm run db:migrate

# Seed data contoh (2 matkul, ringkasan KaTeX, 2 set @ 10 soal)
npm run db:seed
```

### 4. Jalankan Server Dev
```bash
npm run dev
```
Buka browser di [http://localhost:3000](http://localhost:3000).

---

## 📦 Format Import Soal Massal

Pada halaman **Kelola Soal** suatu set latihan, klik tombol **Import** dan tempel teks dengan format:

```text
Q: Rumus kimia air adalah?
A) H2O *
B) CO2
C) NaCl
Pembahasan: Air tersusun dari 2 atom H dan 1 atom O.

Q: Berapakah hasil dari $2^3$?
A) 6
B) 8 *
C) 9
D) 12
Pembahasan: $2^3 = 2 \times 2 \times 2 = 8$.
```

**Aturan:**
- Setiap butir dipisahkan oleh satu atau lebih baris kosong.
- Baris pertama wajib berawalan `Q:`.
- Pilihan berawalan `A)`, `B)`, `C)`, dst. (minimal 2, maksimal 5).
- Tepat **satu** opsi diberi tanda bintang `*` di akhir sebagai kunci.
- Bagian `Pembahasan:` bersifat opsional.

---

## 🐳 Deployment (Docker & Caddy)

### 1. Build & Jalankan via Docker Compose
```bash
# Pastikan .env.local sudah berisi secret dan hash password yang aman
docker compose up -d --build
```

Aplikasi berjalan di port `3000` dengan volume persisten:
- `./data` → menyimpan file database SQLite (`app.db`).
- `./uploads` → menyimpan berkas yang diunggah.

### 2. HTTPS Otomatis dengan Caddy
Gunakan template `Caddyfile` yang disediakan:
```caddy
your-domain.com {
  reverse_proxy localhost:3000
}
```

---

## 💾 Prosedur Backup & Restore

### Backup
Jalankan script backup bawaan (menggunakan perintah SQLite `VACUUM INTO` untuk snapshot yang aman dari transaksi bersamaan):
```bash
npm run backup
```
File backup disimpan ke direktori `backups/app-YYYY-MM-DDTHH-mm-ss.db` (otomatis mempertahankan 7 backup terakhir).

Untuk mengotomatisasi lewat crontab harian (pukul 02:00):
```cron
0 2 * * * cd /path/to/app && npm run backup >> /var/log/app-backup.log 2>&1
```

### Restore
1. Hentikan aplikasi: `docker compose down` (atau matikan node process).
2. Salin file snapshot ke lokasi aktif:
   ```bash
   cp backups/app-2026-11-30T....db data/app.db
   ```
3. Nyalakan kembali aplikasi: `docker compose up -d`.

---

## ✅ Kriteria Penerimaan MVP (Tervalidasi)

- [x] **F-01/02/03** Auth via scrypt hash env var, sesi cookie httpOnly, proteksi seluruh rute privat via middleware.
- [x] **F-10/11/12** CRUD matkul dengan cascade delete seluruh relasi dan tab Ringkasan/Latihan.
- [x] **F-20/21/22/23** CRUD ringkasan, Markdown + KaTeX, template picker (Cornell, Ringkasan Bab, Istilah, Kosong), tipografi responsif.
- [x] **F-30/31/32/33/34** CRUD set latihan, kelola soal 2–5 opsi, import massal dari format teks dengan deteksi error, duplikasi soal.
- [x] **F-40/41/42/43** Player satu soal per layar, penyimpanan sementara di `sessionStorage`, peringatan soal kosong, kalkulasi skor server-side.
- [x] **F-50/51/52/53** Rekap hasil benar/salah/kosong, ulasan per butir dengan navigasi Sebelumnya/Berikutnya, riwayat percobaan.
- [x] **Non-Fungsional** Mobile-first UI (>44px touch targets, bottom bar, responsive modal/inputs), WAL mode SQLite, Docker + Caddy deployment ready.
