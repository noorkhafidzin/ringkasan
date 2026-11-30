# Ringkasan - Implementation Plan

Berdasarkan `DESIGN.md`. Branch kerja: `feat/summary-images`.

Aturan tetap: tidak mengubah nomor versi tanpa konfirmasi eksplisit. Tidak ada perubahan skema database, sehingga tidak ada migrasi Drizzle.

## Urutan Pekerjaan

### 1. Fondasi

- `next.config.ts`: tambah `experimental.serverActions.bodySizeLimit = "24mb"`.
- `src/lib/image-tokens.ts`: utilitas murni untuk token `upload:N`, escape alt text, parser regex, dan penggantian token dengan URL akhir. Bisa dipakai client dan server.
- `src/lib/uploads.ts`: utilitas server-only untuk allowlist MIME, batas 2 MB, batas 10 file, sanitizer nama, penyimpanan ke folder uploads, penghapusan berkas, dan ekstraksi nama berkas dari konten.
- `src/app/api/uploads/[file]/route.ts`: route GET yang memvalidasi pola nama dan mengirim berkas dengan header aman. Perlindungan sesi sudah berasal dari middleware yang ada.

### 2. Renderer dan Editor

- `src/components/markdown/renderer.tsx`: tambah prop `imageSrcResolver` dan izinkan protokol `upload` pada sanitizer. Tambah override komponen `img` untuk kelas tampilan dan lazy loading.
- `src/components/markdown/editor.tsx`: tambah tombol sisip gambar, area drop, paste gambar dari clipboard, validasi klien, objek URL sementara, dan penyisipan token di posisi kursor. Teruskan daftar file ke form pembungkus lewat callback.

### 3. Server Actions dan Form

- `src/app/actions/summaries.ts`: perluas `createSummary`, `updateSummary`, dan `deleteSummary`. Ambil file dari FormData, validasi ulang di server, hasilkan ID lebih awal, simpan berkas, ganti token, simpan teks, lalu bersihkan berkas yang tidak direferensikan. Kembalikan `{ error }` saat gagal, jangan lempar error mentah.
- `src/app/(main)/s/[subjectId]/summary/new/new-summary-form.tsx` dan `src/app/(main)/summary/[id]/edit/edit-summary-form.tsx`: simpan state file pending, masukkan file ke FormData saat submit dengan kunci `image_0`, `image_1`, dan seterusnya.

### 4. Pengujian dan Verifikasi

- Unit test untuk parser token, sanitizer alt text, dan ekstraksi nama berkas memakai `node:test`.
- Jalankan `npx tsc --noEmit` dan `npm run build`.
- Uji manual di browser untuk sisip via tombol, drag and drop, clipboard, pratinjau, hapus gambar dari teks, edit ringkasan, dan hapus ringkasan.
- Periksa isi folder uploads setelah setiap skenario.
- Commit ke branch `feat/summary-images`, lalu minta arahan sebelum merge atau push.

## Pemetaan Arsitektur

| Area | Keputusan Implementasi |
|---|---|
| React Server Component | Halaman baca ringkasan tetap async server component |
| Client Component | `MarkdownEditor`, form ringkasan, dan resolver pratinjau |
| Server Action | `createSummary`, `updateSummary`, `deleteSummary` dengan Zod |
| Migrasi Drizzle | Tidak ada, skema tidak berubah |
| Route Handler | `GET /api/uploads/[file]` untuk menyajikan berkas privat |
| State | Server-first, state klien hanya file pending dan `useTransition` |
| Styling | Tailwind CSS v4, target sentuh minimal 44px, tanpa overflow 360px |

## Risiko yang Dicek Saat Implementasi

- Protokol `upload` harus lolos sanitizer saat pratinjau, tetapi tidak boleh muncul di data tersimpan.
- `Blob` URL harus dicabut saat komponen unmount atau setelah submit berhasil.
- Kegagalan di tengah proses harus menghapus berkas yang baru ditulis.
- Batas body 24 MB dipilih untuk menampung 10 file @2 MB ditambah overhead multipart.
