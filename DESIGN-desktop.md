# Ringkasan - Design Document: Tampilan Desktop

Tanggal: 3 Desember 2026

Status: desain disetujui dan seluruh fase selesai. Fase 1 (shell dan navigasi), Fase 2 (lebar halaman), Fase 3 (reader dan rail TOC), Fase 4 (panel quiz), Fase 5 (panel review), dan Fase 6 (verifikasi akhir) sudah dikerjakan dan terverifikasi. Versi aplikasi dinaikkan menjadi `0.2.0` setelah seluruh fase selesai.

## 1. Understanding Summary

- Yang dibangun: lapisan layout desktop berupa app shell dengan sidebar navigasi statis, konten yang memakai lebar layar, reader dua kolom dengan rail daftar isi, serta panel soal permanen di halaman quiz dan pembahasan.
- Alasan: seluruh halaman saat ini terkunci pada `max-w-lg` atau `max-w-2xl` di tengah layar dengan bottom nav bergaya ponsel, sehingga desktop terasa seperti aplikasi mobile yang diperbesar.
- Pengguna: satu pengguna self-hosted yang membaca ringkasan dan mengerjakan latihan dari laptop maupun ponsel.
- Batas teknis: Next.js 15 App Router (RSC dan Server Actions), React 19, Tailwind CSS v4, SQLite dengan Drizzle. Tidak ada perubahan skema database, tidak ada dependency baru, dan tidak ada perubahan alur data.
- Bukan tujuan: redesign visual total, multi-user atau admin panel, aplikasi native atau PWA baru, pencarian global, command palette, sidebar yang bisa di-collapse, dan perubahan versi.
- Prinsip: mobile tetap utuh. Semua perilaku desktop ditambahkan lewat breakpoint `md`, `lg`, dan `xl`, tanpa mengubah DOM atau interaksi mobile yang sudah ada.

## 2. Technical Architecture

- Rendering: tetap React Server Components. Shell hanya menentukan chrome, bukan data. Tidak ada PPR, SSG, atau perubahan strategi render.
- Mutasi data: tidak berubah. Semua Server Actions yang ada dipakai apa adanya.
- State: server-first. State klien baru hanya `usePathname` pada shell dan sidebar, ditambah state TOC yang sudah ada.
- Database dan ORM: tidak berubah. Tidak ada migrasi Drizzle.
- Auth: tidak berubah. `requireAuth` tetap di layout `(main)`.
- Hosting: tidak berubah.
- Breakpoint:
  - `< 768px` mobile: bottom nav, floating TOC, strip nomor horizontal, bilah aksi bawah.
  - `768px` ke atas: sidebar tampil, bottom nav disembunyikan.
  - `1024px` ke atas: panel kanan quiz dan review tampil.
  - `1280px` ke atas: rail TOC reader tampil.
- Keputusan breakpoint dibuat bertahap supaya layar 768 dan 1024 tidak dipaksa memuat tiga kolom sekaligus.

## 3. Component Architecture

### Shell dan navigasi

- `src/components/nav/nav-items.ts` (baru): fungsi murni `getNavItems(pathname)` yang mengembalikan tiga item (Ringkasan, Latihan, Profile) beserta status aktif. Logika dipindahkan dari `bottom-nav.tsx` agar sidebar dan bottom nav tidak punya dua sumber kebenaran.
- `src/components/nav/sidebar.tsx` (baru, client): `aside` fixed selebar 240px, `hidden md:flex`, berisi logo, nama aplikasi, tiga link dengan `aria-current="page"`, dan tombol Keluar di bagian bawah. Semua surface memakai varian `dark:`.
- `src/components/nav/app-shell.tsx` (baru, client): membaca `usePathname`, mendeteksi rute immersive (`/play` dan `/review`), lalu merender skip link, sidebar, `<main id="content">`, dan bottom nav. `children` tetap server component yang dikirim sebagai prop.
- `src/app/(main)/layout.tsx`: tetap server component, cukup `requireAuth()` lalu membungkus `children` dengan `AppShell`.
- Padding konten: `md:pl-60` hanya diterapkan ketika rute bukan immersive, sehingga quiz dan review tetap memakai lebar penuh.
- `bottom-nav.tsx`: tambah `md:hidden` pada elemen `nav`. Perilaku collapse, scroll, dan sembunyi di rute immersive tidak diubah.
- Skip link: `href="#content"`, tersembunyi secara visual sampai menerima fokus keyboard.

### Lebar halaman

- Home, daftar matkul, daftar latihan, detail quiz, dan profile: `max-w-lg md:max-w-3xl`.
- Detail attempt: `max-w-lg md:max-w-2xl` karena isinya ringkasan skor, bukan bacaan panjang.
- Form ringkasan baru dan edit: `max-w-2xl md:max-w-3xl`.
- Daftar matkul: `md:grid-cols-1 lg:grid-cols-2`, karena dua kolom pada viewport 768 hanya menyisakan sekitar 250px per kartu.
- Kartu metrik profile: `lg:grid-cols-4` untuk empat metrik yang sudah ada. Angka dan label tidak berubah.
- Form dan editor tetap satu kolom. Pratinjau berdampingan tidak masuk lingkup ini.

### Reader ringkasan

- `summary-reader-view.tsx`: wrapper luar menjadi `max-w-2xl xl:max-w-5xl`, lalu grid `xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-10 xl:items-start`.
- Kolom artikel tetap `min-w-0` dan mempertahankan `overflow-x-hidden` supaya tabel dan KaTeX tidak bocor.
- `summary-toc.tsx`: satu komponen merender dua varian dari state yang sama.
  - Rail: `hidden xl:block sticky top-20`, daftar heading dengan penanda aktif, `max-height: calc(100vh - 6rem)`, scroll internal.
  - Floating: pembungkus yang ada diberi `xl:hidden`.
  - Pelacak heading aktif memakai satu listener scroll ber-throttle `requestAnimationFrame`, bukan observer per heading. Ini memilih heading terakhir yang sudah melewati 96px dari atas, jadi penanda tetap benar saat halaman mencapai dasar dan tidak bisa digulir lagi.
  - Tombol rail memakai `aria-current` untuk heading aktif dan menghormati `prefers-reduced-motion` saat `scrollIntoView`.
- Meta card dan navigasi bab tetap seperti sekarang, hanya mengikuti lebar grid.

### Quiz player

- `quiz-player.tsx`: isi soal dibungkus grid `lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8` di dalam `lg:max-w-5xl`.
- Strip nomor horizontal dan bilah aksi bawah diberi `lg:hidden`.
- Panel kanan `hidden lg:flex sticky top-20` berisi grid nomor dengan status jawaban, teks progress, tombol Sebelumnya, Berikutnya, dan Selesai. Semua memakai handler yang sudah ada (`setCurrent`, `handleSubmit`, `answers`), bukan state baru.
- Panel tidak dirender sebagai komponen terpisah yang menduplikasi logika; cukup blok markup tambahan di file yang sama agar perubahan tetap lokal.
- Header tetap sticky dan tetap memuat tombol Selesai untuk mobile.

### Review pembahasan

- `review-all-view.tsx`: kontainer konten menjadi `lg:max-w-5xl`, lalu grid `lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8`.
- Panel kanan `hidden lg:flex sticky top-20` berisi grid nomor, status benar/salah/kosong, dan skor. Memakai `activeNo`, `goTo`, dan data item yang sudah ada.
- Bilah navigasi bawah dan tombol "Daftar Soal" di header diberi `lg:hidden`. Drawer tetap dipakai di mobile.
- Daftar soal tetap dirender sebagai satu alur scroll seperti sekarang, jadi perilaku pembacaan tidak berubah.
- Penanda soal aktif memakai satu listener scroll ber-throttle `requestAnimationFrame`, bukan `IntersectionObserver`. Saat halaman mencapai dasar, soal terakhir langsung menjadi aktif.

### Top bar

- `top-bar.tsx`: latar dan border tetap full-bleed, sedangkan baris isi memakai `mx-auto w-full max-w-5xl px-4` dan bisa ditimpa lewat `contentClassName` agar judul sejajar dengan kontainer halaman.
- Tidak ada perubahan pada tombol kembali, subtitle, progress bar, atau perilaku sticky.

## 4. Data Flow

Tidak ada alur data baru.

1. Layout `(main)` memanggil `requireAuth`, lalu merender `AppShell` dengan `children` dari server.
2. `AppShell` dan `Sidebar` hanya membaca `pathname` untuk status aktif dan deteksi rute immersive.
3. Halaman tetap mengambil data di server seperti sekarang.
4. Quiz tetap menyimpan jawaban di `sessionStorage` dan mengirim lewat `submitAttempt`.
5. Review tetap memakai data attempt dan urutan soal yang tersimpan.
6. Rail TOC memakai heading hasil `parseHeadings` dan satu pelacak scroll yang sama dengan floating TOC.

## 5. AI Features

Tidak ada fitur AI dalam desain ini.

## 6. Assumptions

- Sidebar selebar 224px di `md` dan 240px di `lg`, selalu tampil, tanpa tombol collapse dan tanpa daftar matkul. Lebar 224px dipilih agar viewport 768 masih menyisakan sekitar 544px konten.
- Bottom nav hanya untuk mobile dan tidak berubah bentuk.
- Rail TOC hanya muncul di `xl`. Pada 1024 sampai 1279 artikel tetap dibatasi `max-w-2xl`, jadi lebarnya tidak melebar berlebihan.
- Panel quiz dan review muncul di `lg` karena keduanya lebih toleran terhadap kolom sempit.
- Rute immersive dikenali lewat fungsi terpusat `isImmersivePath` dengan pencocokan eksplisit ke pola `/quiz/:id/play` dan `/attempt/:id/review`, bukan substring bebas.
- Tidak ada dependency baru. Ikon tetap memakai `lucide-react`.
- Dark mode yang sudah ada menjadi acuan warna untuk semua surface baru.
- Tidak ada perubahan pada PRD, database, Server Actions, atau nomor versi.

## 7. Decision Log

| # | Keputusan | Alternatif | Alasan |
|---|---|---|---|
| 1 | App shell terpusat di layout `(main)` | Layout per halaman atau parallel routes | Diff paling kecil, konsisten, dan tidak merombak struktur route |
| 2 | Sidebar tampil di semua halaman kecuali quiz dan review | Selalu tampil atau hanya halaman hub | Halaman fokus butuh lebar dan perhatian penuh |
| 3 | Sidebar statis berisi tiga item | Tambah daftar matkul atau ringkasan terbaru | Cukup untuk navigasi, tanpa query tambahan di layout |
| 4 | Breakpoint sidebar `md`, panel soal `lg`, rail TOC `xl` | Semua di `lg` | Mencegah tiga kolom di layar 1024 dan 768 |
| 5 | Rail dan floating TOC memakai satu pelacak scroll | Dua komponen dengan observer terpisah | Satu sumber state, tanpa kerja ganda, dan tetap akurat di dasar halaman |
| 6 | Quiz dan review memakai panel kanan, bukan sidebar | Sidebar tetap tampil | Fokus pengerjaan soal lebih penting daripada navigasi global |
| 7 | Form dan editor tetap satu kolom | Pratinjau berdampingan | Menghindari perubahan alur authoring di luar lingkup |
| 8 | Top bar dibatasi `max-w-5xl` | Full width atau per halaman | Menjaga judul sejajar dengan kontainer terlebar |
| 9 | Lebar konten dinaikkan per halaman | Satu kontainer global | Tidak perlu mengubah struktur semua halaman sekaligus |
| 10 | Skip link ditambahkan | Tanpa skip link | Navigasi keyboard desktop jadi masuk akal |
| 11 | Sidebar 224px di `md`, 240px di `lg` | Tetap 240px atau 256px | Menjaga konten tetap lega di viewport 768 |
| 12 | `isImmersivePath` memakai regex eksplisit | `pathname.includes(...)` | Menghindari salah tangkap rute lain di masa depan |
| 13 | `TopBar` menerima `contentClassName` | Memaksa satu `max-w-5xl` global | Halaman bisa menyelaraskan judul dengan kontainer masing-masing |
| 14 | Artikel reader tetap `max-w-2xl` sampai `xl` | Melebar penuh di `lg` | Baris baca tetap nyaman saat rail TOC belum muncul |
| 15 | Daftar matkul dua kolom di `lg` | Dua kolom di `md` | Pada viewport 768 dua kartu hanya sekitar 250px dan judul terpotong |
| 16 | Padding horizontal `TopBar` dipindah ke baris dalam | Padding tetap di `header` | Lebar baris dan kontainer halaman bisa benar-benar sejajar |
| 17 | Restore `sessionStorage` quiz lewat layout effect, bukan initializer render | Tetap membaca storage saat render | Menghilangkan hydration mismatch yang membuat kelas `dark` hilang di rute play |
| 18 | Review memakai scroll tracker dengan aturan dasar halaman | `IntersectionObserver` dengan band sempit | Penanda soal terakhir tetap benar saat halaman tidak bisa digulir lagi |

## 8. Risks and Mitigations

| Risiko | Mitigasi | Status |
|---|---|---|
| Judul top bar tidak sejajar dengan kontainer halaman | `TopBar` memakai `contentClassName` yang sama dengan kontainer, dan padding dipindah ke baris dalam | Selesai di Fase 2 |
| Sidebar 240px menyisakan 528px di viewport 768 | Sidebar 224px di `md`, 240px hanya di `lg`; padding konten mengikuti | Mitigasi siap di Fase 1 |
| Deteksi immersive salah tangkap rute lain | `isImmersivePath()` memakai regex eksplisit untuk `/quiz/:id/play` dan `/attempt/:id/review` | Mitigasi siap di Fase 1 |
| Reader 1024 sampai 1279 tanpa rail TOC terasa terlalu lebar | Artikel tetap dibatasi `max-w-2xl` sampai `xl` | Selesai di Fase 3 |
| `AppShell` client membungkus halaman dan berisiko menyeret data fetching | `AppShell` tidak melakukan fetch dan tidak menerima data; `children` tetap server component yang dikirim sebagai prop | Mitigasi siap di Fase 1 |
| Dua kolom daftar matkul terlalu sempit di viewport 768 | Grid dua kolom baru aktif di `lg`; pada `md` kartu tetap satu kolom | Selesai di Fase 2 |
| Bottom nav bisa muncul di tablet atau saat rotasi | `md:hidden` pada elemen `nav`, diuji pada 768 dan 1024 px serta rotasi | Verifikasi di Fase 6 |
| Rail dan floating TOC memakai pelacak ganda | Satu `SummaryToc` merender rail dan floating dari state yang sama | Selesai di Fase 3 |
| Penanda heading aktif basi saat halaman mencapai dasar | Pelacak scroll memilih heading terakhir di atas 96px, bukan intersection band | Selesai di Fase 3 |
| Hydration mismatch quiz menghapus kelas `dark` saat halaman dimuat langsung | Urutan dan jawaban dipulihkan di layout effect setelah render server yang identik, sebelum paint | Selesai di Fase 4 |
| Penanda soal review basi di dasar halaman | Scroll tracker memilih soal terakhir di atas 96px dan memaksa soal terakhir aktif saat mencapai dasar | Selesai di Fase 5 |

## 9. Implementation Plan

### Fase 1: Shell dan navigasi

1. Buat `src/components/nav/nav-items.ts`: `getNavItems()` dan `isImmersivePath()`.
2. Buat `src/components/nav/sidebar.tsx` dengan logo, tiga link, `aria-current`, dan tombol Keluar. Lebar `w-56 lg:w-60`.
3. Buat `src/components/nav/app-shell.tsx` dengan skip link, sidebar kondisional, padding `md:pl-56 lg:pl-60`, dan bottom nav. Tanpa fetch.
4. Ubah `src/app/(main)/layout.tsx` memakai `AppShell`.
5. Refactor `bottom-nav.tsx` memakai `getNavItems` dan `isImmersivePath`, lalu tambah `md:hidden`.
6. Tambah prop `contentClassName` pada `top-bar.tsx` sebagai persiapan penyelarasan Fase 2.

### Fase 2: Lebar halaman

1. Sesuaikan kontainer di home, `subject-list`, halaman matkul, `subject-tabs`, `quizzes-view`, detail quiz, attempt, dan profile.
2. Sembunyikan logo di `TopBar` beranda pada `md` ke atas agar brand tidak tampil dua kali bersama sidebar.
3. Ubah daftar matkul menjadi dua kolom di `lg` (pada 768 sidebar menyisakan ruang terlalu sempit untuk dua kartu).
4. Ubah kartu metrik profile menjadi empat kolom di `lg`.
5. Sesuaikan kontainer form ringkasan baru, edit ringkasan, dan editor quiz.

### Fase 3: Reader dan rail TOC

1. Ubah wrapper `summary-reader-view.tsx` menjadi grid dua kolom di `xl`.
2. Perluas `summary-toc.tsx` agar merender rail desktop dan floating mobile dari satu state.
3. Tambah `aria-current`, batas tinggi rail, dan dukungan `prefers-reduced-motion`.
4. Samakan `contentClassName` TopBar dengan lebar kontainer `xl:max-w-5xl`.

### Fase 4: Quiz player

1. Bungkus isi soal dalam grid `lg` dan samakan baris header dengan kontainer `lg:max-w-5xl`.
2. Sembunyikan strip nomor, progress bar tipis, dan bilah aksi bawah di `lg`; tombol Selesai header tetap untuk mobile.
3. Tambah panel kanan sticky berisi grid nomor, progress, dan aksi.
4. Pindahkan pemulihan `sessionStorage` ke layout effect agar render server dan klien identik, tanpa hydration mismatch dan tanpa kehilangan kelas `dark`.

### Fase 5: Review pembahasan

1. Ubah kontainer menjadi grid `lg` dan samakan `contentClassName` TopBar dengan `max-w-lg lg:max-w-5xl`.
2. Sembunyikan bilah bawah dan tombol daftar soal di `lg`; drawer tetap untuk mobile.
3. Tambah panel kanan sticky berisi grid status, skor, dan hitungan benar/salah/kosong.
4. Ganti penanda aktif berbasis `IntersectionObserver` dengan scroll tracker yang juga menangani posisi dasar halaman.

### Fase 6: Verifikasi

1. `npx tsc --noEmit`.
2. `npm test`.
3. `npm run build` dan bandingkan ukuran bundle dengan baseline:
   - `/summary/[id]` 119 kB
   - `/attempt/[id]` 108 kB
   - `/attempt/[id]/review` 120 kB
   - `/quiz/[id]/play` 116 kB
   - `/quizzes` 119 kB
   - shared 103 kB
4. Uji visual pada 390, 768, 1024, 1280, dan 1440 px, light dan dark.
5. Pastikan `scrollWidth - innerWidth <= 0` di semua halaman.
6. Uji keyboard: skip link, urutan tab, `aria-current`, fokus rail TOC.
7. Uji alur quiz: pilih jawaban, pindah soal dari panel, submit, dan lihat review.
8. Pastikan bottom nav hilang di `md` dan tetap utuh di mobile, termasuk saat scroll dan di rute immersive.
9. Commit ke `dev` setelah verifikasi. Tanpa perubahan versi.

Hasil Fase 6: `tsc` bersih, `npm test` 6/6, dan `npm run build` lulus. Bundle akhir `/summary/[id]` 120 kB, `/attempt/[id]` 108 kB, `/attempt/[id]/review` 121 kB, `/quiz/[id]/play` 117 kB, `/quizzes` 119 kB, `/profile` 124 kB, shared 103 kB. Semua halaman diuji pada 390, 768, 1024, 1280, dan 1440 px dalam mode terang dan gelap, tanpa overflow horizontal. Alur quiz dari menjawab 10 soal, submit, halaman hasil, sampai panel review berjalan. Fokus keyboard pada sidebar, rail TOC, panel quiz, dan panel review memakai outline 2px.

## 10. Verification Checklist

- [x] Sidebar muncul mulai 768px dan hilang di bawahnya.
- [x] Bottom nav tidak tampil di desktop dan tetap berfungsi di mobile.
- [x] Sidebar dan bottom nav menyembunyikan diri di `/play` dan `/review`.
- [x] Skip link terlihat saat fokus keyboard dan melompat ke `#content`.
- [x] Tidak ada overflow horizontal di 390, 768, 1024, 1280, dan 1440 px.
- [x] Kontainer halaman melebar di `md` dan judul top bar sejajar dengan kontainer.
- [x] Daftar matkul dua kolom di `lg` dan kartu metrik profile empat kolom di `lg`.
- [x] Label jumlah di beranda berbunyi "N Ringkasan".
- [x] Reader menampilkan rail TOC di 1280px ke atas dengan heading aktif yang benar.
- [x] Floating TOC tetap berfungsi di bawah 1280px.
- [x] Quiz menampilkan panel kanan di 1024px ke atas; aksi mobile tetap berfungsi di bawahnya.
- [x] Review menampilkan panel kanan di 1024px ke atas; aksi mobile tetap berfungsi di bawahnya.
- [x] Semua surface baru punya varian dark mode yang terbaca.
- [x] Target sentuh mobile tetap minimal 44px.
- [x] `tsc`, `npm test`, dan `npm run build` lulus tanpa kenaikan bundle yang berarti.
