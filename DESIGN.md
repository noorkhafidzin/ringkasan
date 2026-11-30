# Ringkasan - Design Document

Tanggal: 30 November 2026

Dokumen ini adalah hasil brainstorming untuk dukungan gambar pada ringkasan materi. Status: desain disetujui dan implementasi diverifikasi.

## 1. Understanding Summary

- Yang dibangun: cara memasukkan, menyimpan, menyajikan, dan membersihkan gambar di ringkasan materi.
- Alasan: PRD F-21 sudah menjanjikan dukungan gambar, tetapi aplikasi saat ini hanya menyimpan teks Markdown.
- Pengguna: satu pengguna self-hosted yang mengelola ringkasan dan latihan dari ponsel maupun desktop.
- Ruang lingkup: hanya ringkasan. Butir soal dan opsi jawaban tetap teks.
- Batas teknis: Next.js 15 App Router, Server Actions, Drizzle, SQLite, Tailwind CSS v4, folder `uploads` bermount di container.
- Bukan tujuan: galeri berkas, pengelolaan aset lintas ringkasan, AI, SEO publik, multi-user, atau migrasi ke penyimpanan cloud.

## 2. Technical Architecture

- Rendering strategy: tetap React Server Components untuk halaman baca dan Server Components untuk pengambilan data. Tidak ada PPR, SSG, atau perubahan ke SSR.
- Data mutation: `createSummary` dan `updateSummary` diperluas menerima FormData yang berisi teks dan file gambar. Tidak ada REST API untuk tulis data.
- State management: server-first. State klien hanya berisi daftar file pending dan `useTransition` untuk status tombol. Tidak ada TanStack Query atau Zustand.
- Database & ORM: SQLite WAL via `better-sqlite3` dengan Drizzle. Tidak ada tabel baru.
- Auth: sesi cookie `httpOnly` yang sudah ada, middleware privat, dan proteksi origin bawaan Server Actions.
- Hosting & deployment: satu container Docker dari GHCR dengan volume `./data` dan `./uploads`. Biaya tidak berubah.
- Route baru: `GET /api/uploads/[file]` untuk menyajikan berkas. Middleware otomatis menolak akses tanpa sesi.

## 3. Component Architecture

- `MarkdownEditor` tetap client component. Ditambah tombol "Sisip Gambar", area drop, dan handler paste gambar dari clipboard pada textarea. Ketiganya memanggil satu handler yang sama.
- `MarkdownRenderer` tetap dipakai untuk tab pratinjau dan halaman baca. Ditambah prop opsional `imageSrcResolver` untuk memetakan token pratinjau ke URL sementara browser.
- Token pratinjau berbentuk `![alt](upload:N)`. Schema sanitizer diperluas supaya protokol `upload` tidak dibuang saat pratinjau.
- Komponen `img` hasil render diberi class `block max-w-full h-auto rounded-lg border border-gray-200`. Gambar pertama langsung dimuat, gambar setelahnya memakai lazy loading.
- Tidak ada komponen galeri dan tidak ada pustaka baru. Selain tombol dan drag and drop, gambar juga bisa ditempel dari clipboard.
- Styling memakai Tailwind CSS v4. Target sentuh minimal 44px, toolbar boleh membungkus, dan tidak boleh ada overflow horizontal pada lebar 360px.

## 4. Data Flow

1. Pengguna memilih, melepas, atau menempel file. Klien memeriksa ekstensi dan ukuran, lalu membuat URL sementara dengan `URL.createObjectURL`.
2. Alt text diambil dari nama file setelah ekstensi dibuang. Karakter `[`, `]`, dan `\` di-escape supaya Markdown tetap valid.
3. Editor menyisipkan token di posisi kursor memakai `selectionStart` dan `selectionEnd`.
4. Saat Simpan, klien mengirim `title`, `content` yang masih berisi token, serta file sebagai `image_0`, `image_1`, dan seterusnya.
5. Server Action memanggil `requireAuthForAction`, lalu memvalidasi teks dengan Zod dan setiap file dengan allowlist MIME, ukuran maksimal 2 MB, dan batas 10 file per ringkasan.
6. ID ringkasan dibuat lebih awal dengan `randomUUID` untuk ringkasan baru, atau diambil dari parameter untuk ringkasan yang diedit.
7. Berkas ditulis ke `/app/uploads/<summaryId>-<uuid>.<ext>`.
8. Token diganti dengan `/api/uploads/<summaryId>-<uuid>.<ext>` sebelum konten disimpan ke database.
9. Jika database gagal, semua berkas yang baru ditulis dihapus, lalu Action mengembalikan `{ error }`. Tidak ada error mentah yang dilempar ke klien.
10. Untuk edit, server membandingkan daftar berkas lama dan baru, lalu menghapus berkas yang tidak lagi direferensikan. Penghapusan dibatasi pada awalan `<summaryId>-`.
11. Route `GET /api/uploads/[file]` memeriksa pola nama, menolak path traversal, menentukan `Content-Type` dari ekstensi, serta mengirim header `nosniff` dan `Cache-Control: private`.

## 5. AI Features

Tidak ada fitur AI, LLM, embedding, atau generative output dalam desain ini. Bagian ini sengaja kosong sesuai prinsip YAGNI.

## 6. Assumptions

- Format yang diizinkan: PNG, JPG, dan WebP. SVG dan GIF tidak didukung.
- Ukuran maksimal 2 MB per berkas.
- Jumlah gambar maksimal 10 per ringkasan. Angka ini belum divalidasi dan bisa diubah.
- Alt text berasal dari nama file, bukan diisi manual.
- Nama berkas di server memakai UUID agar tidak bertabrakan dan tidak membocorkan nama asli.
- Batas body Server Actions dinaikkan menjadi 24 MB untuk menampung 10 file @2 MB plus overhead multipart.
- Sanitizer Markdown tidak diubah selain menambahkan protokol `upload` untuk kebutuhan pratinjau.
- Halaman baca tidak pernah menerima token `upload:N`, jadi resolver hanya dipakai di editor.
- Satu gambar per ringkasan bisa muncul lebih dari satu kali di teks. Pembersihan memakai himpunan referensi unik.
- Aplikasi tetap untuk satu pengguna, tanpa multi-tenant dan tanpa penyimpanan eksternal.

## 7. Decision Log

| # | Keputusan | Alternatif | Alasan |
|---|---|---|---|
| 1 | Gambar hanya di ringkasan | Soal dan opsi jawaban | Sesuai arah pengguna |
| 2 | Unggah lokal | URL eksternal dan base64 | Konsisten dengan self-hosted |
| 3 | Tombol, drag and drop, dan paste clipboard | Galeri | Praktis di ponsel dan desktop |
| 4 | Unggah saat ringkasan disimpan | Unggah saat file dipilih | Pratinjau memakai URL browser, file yatim lebih sedikit |
| 5 | Bersih berkas otomatis | Hapus manual | Tidak menumpuk |
| 6 | PNG, JPG, WebP, maksimal 2 MB | GIF dan batas 10 MB | Aman dan ringan |
| 7 | Alt text dari nama file | Input wajib atau kosong | Disepakati pengguna |
| 8 | Akses gambar hanya untuk login | Publik dan signed URL | Konsisten dengan middleware |
| 9 | Server Action plus token | Route handler terpisah dan BLOB SQLite | Satu request dan kode minimal |
| 10 | Token `upload:N` sebagai jembatan pratinjau | Blob URL langsung dan data URI | Sanitizer membuang blob dan base64 |
| 11 | `imageSrcResolver` pada MarkdownRenderer | Render manual atau mengubah sanitizer saja | Pratinjau tetap memakai renderer yang sama |
| 12 | Penamaan `<summaryId>-<uuid>.<ext>` | Nama asli dan hash konten | Aman dari traversal dan memisahkan kepemilikan |
| 13 | Batas body Server Actions 24 MB | Route handler upload atau kompresi | Menampung 10 file @2 MB plus overhead multipart |
| 14 | Gambar pertama eager, lainnya lazy | Semua eager atau semua lazy | Menjaga LCP tanpa memuat semua gambar |
| 15 | `error.tsx` pada segmen `(main)` | Error global atau tanpa boundary | Mencegah halaman error polos |
| 16 | `node:test` untuk unit test | Vitest atau Playwright saja | Tanpa dependency baru |

## 8. Open Risks

- Tinggi gambar belum diketahui sebelum berkas dimuat, sehingga bisa terjadi pergeseran layout kecil. Mitigasi opsional: menyimpan dimensi asli saat unggah.
- Batas 10 gambar per ringkasan masih asumsi. Perlu dipantau saat pemakaian nyata.
- Alt text dari nama file bisa kurang deskriptif untuk pembaca layar.
- Jika proses mati antara penulisan berkas dan penyimpanan database, berkas bisa tertinggal. Rencana sweep berkas yatim belum masuk MVP.
- Batas body Server Actions bisa berubah saat upgrade Next.js, jadi perlu pengecekan ulang.
- Tidak ada CSP baru dalam fitur ini supaya KaTeX dan Tailwind tidak terganggu. Keputusan ini perlu ditinjau jika aturan keamanan diperketat.
