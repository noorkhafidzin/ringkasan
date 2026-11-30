#!/usr/bin/env node
/**
 * Seed script sesuai Kriteria Penerimaan MVP (PRD Bagian 16):
 * - 2 matkul (Kimia Organik, Fisika Dasar)
 * - Masing-masing minimal 1 ringkasan dan 1 set berisi 10 soal
 * - Menggunakan format dan rumus KaTeX nyata
 */
import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

const dbPath = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "app.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const now = Date.now();

// Insert Subject 1: Kimia Organik
const s1Id = crypto.randomUUID();
db.prepare("INSERT OR REPLACE INTO subjects (id, name, created_at) VALUES (?, ?, ?)").run(
  s1Id,
  "Kimia Organik",
  now,
);

// Summary 1
const sum1Id = crypto.randomUUID();
const sum1Content = `## Tujuan Pembelajaran

- Memahami konsep dasar hibridisasi orbital karbon ($sp^3$, $sp^2$, $sp$).
- Mengidentifikasi gugus fungsi utama dalam senyawa organik.
- Menuliskan rumus molekul dan struktur Lewis secara benar.

## Konsep Kunci

Karbon memiliki nomor atom 6 dengan konfigurasi elektron $1s^2 2s^2 2p^2$. Dalam keadaan tereksitasi, satu elektron $2s$ dipromosikan ke $2p$, memungkinkan terbentuknya empat ikatan kovalen.

### Hibridisasi Karbon

| Tipe Hibridisasi | Bentuk Geometri | Sudut Ikatan | Contoh |
|------------------|-----------------|--------------|--------|
| $sp^3$ | Tetrahedron | $109.5^\\circ$ | Metana ($\\text{CH}_4$) |
| $sp^2$ | Trigonal planar | $120^\\circ$ | Etena ($\\text{C}_2\\text{H}_4$) |
| $sp$ | Linear | $180^\\circ$ | Etuna ($\\text{C}_2\\text{H}_2$) |

## Rumus Penting

Energi ikatan rata-rata untuk ikatan karbon:

$$
\\Delta H^\\circ = \\sum D(\\text{ikatan putus}) - \\sum D(\\text{ikatan terbentuk})
$$

Persamaan reaksi pembakaran sempurna hidrokarbon:

$$
\\text{C}_n\\text{H}_{2n+2} + \\left(\\frac{3n+1}{2}\\right)\\text{O}_2 \\rightarrow n\\text{CO}_2 + (n+1)\\text{H}_2\\text{O}
$$

## Contoh Soal

> Tentukan hibridisasi atom karbon bernomor 2 pada senyawa propena ($\\text{CH}_3\\text{-CH}=\\text{CH}_2$)!
> **Jawaban:** Atom C-2 mengikat 3 domain elektron (1 ikatan tunggal C-C, 1 ikatan rangkap C=C, 1 ikatan C-H), sehingga hibridisasinya adalah **$sp^2$**.

## Kesimpulan

Sifat kimia dan fisik senyawa organik sangat dipengaruhi oleh geometri hibridisasi orbital atom karbon dan keberadaan gugus fungsi polar.
`;

db.prepare(
  "INSERT OR REPLACE INTO summaries (id, subject_id, title, content, created_at) VALUES (?, ?, ?, ?, ?)",
).run(sum1Id, s1Id, "Bab 1 – Ikatan Kimia & Hibridisasi", sum1Content, now);

// Quiz 1: 10 soal
const qz1Id = crypto.randomUUID();
db.prepare("INSERT OR REPLACE INTO quizzes (id, subject_id, title, created_at) VALUES (?, ?, ?, ?)").run(
  qz1Id,
  s1Id,
  "Latihan 1 – Struktur & Hibridisasi",
  now,
);

const qz1Questions = [
  {
    body: "Berapakah sudut ikatan yang dibentuk oleh karbon berhibridisasi $sp^3$ pada molekul metana?",
    options: ["$90^\\circ$", "$109.5^\\circ$", "$120^\\circ$", "$180^\\circ$"],
    ans: 1,
    exp: "Karbon $sp^3$ memiliki geometri tetrahedral simetris dengan sudut ikatan ideal $109.5^\\circ$.",
  },
  {
    body: "Senyawa manakah di bawah ini yang memiliki ikatan rangkap tiga antar atom karbon?",
    options: ["Etana", "Etena", "Etuna", "Propana"],
    ans: 2,
    exp: "Etuna (asetilena, $\\text{C}_2\\text{H}_2$) mengandung ikatan rangkap tiga $-\\text{C}\\equiv\\text{C}-$.",
  },
  {
    body: "Berapa banyak ikatan $\\sigma$ dan $\\pi$ pada molekul etena ($\\text{H}_2\\text{C}=\\text{CH}_2$)?",
    options: [
      "4 $\\sigma$ dan 1 $\\pi$",
      "5 $\\sigma$ dan 1 $\\pi$",
      "5 $\\sigma$ dan 2 $\\pi$",
      "6 $\\sigma$ dan 0 $\\pi$",
    ],
    ans: 1,
    exp: "Terdapat 4 ikatan C-H ($\\sigma$), 1 ikatan C-C ($\\sigma$), dan 1 ikatan C-C ($\\pi$). Total 5 $\\sigma$ dan 1 $\\pi$.",
  },
  {
    body: "Rumus umum alkana rantai terbuka dengan $n$ atom karbon adalah...",
    options: ["$\\text{C}_n\\text{H}_{2n}$", "$\\text{C}_n\\text{H}_{2n+2}$", "$\\text{C}_n\\text{H}_{2n-2}$", "$\\text{C}_n\\text{H}_n$"],
    ans: 1,
    exp: "Alkana jenuh asiklik memiliki rumus umum $\\text{C}_n\\text{H}_{2n+2}$.",
  },
  {
    body: "Gugus fungsi apakah yang menjadi ciri khas dari senyawa alkohol?",
    options: ["$-\\text{COOH}$", "$-\\text{OH}$", "$-\\text{CHO}$", "$-\\text{CO}-$"],
    ans: 1,
    exp: "Gugus hidroksil ($-\\text{OH}$) terikat pada karbon jenuh menandai golongan alkohol.",
  },
  {
    body: "Berapa jumlah isomer dari butana ($\\text{C}_4\\text{H}_{10}$)?",
    options: ["1", "2", "3", "4"],
    ans: 1,
    exp: "Butana memiliki 2 isomer rantai: n-butana dan 2-metilpropana (isobutana).",
  },
  {
    body: "Reaksi antara etena dengan gas hidrogen ($\\text{H}_2$) dengan katalis nikel disebut reaksi...",
    options: ["Substitusi", "Adisi / Hidrogenasi", "Eliminasi", "Oksidasi"],
    ans: 1,
    exp: "Pemutusan ikatan $\\pi$ oleh penambahan molekul hidrogen adalah reaksi adisi hidrokarbon tak jenuh.",
  },
  {
    body: "Hibridisasi atom karbon pada benzena ($\\text{C}_6\\text{H}_6$) adalah...",
    options: ["$sp$", "$sp^2$", "$sp^3$", "$sp^3d$"],
    ans: 1,
    exp: "Semua 6 atom karbon pada cincin benzena mengalami hibridisasi $sp^2$ membentuk sistem $\\pi$ terdelokalisasi.",
  },
  {
    body: "Senyawa di bawah ini yang bersifat optis aktif (memiliki atom karbon kiral) adalah...",
    options: [
      "Metana",
      "Etanol",
      "2-klorobutana",
      "Propana",
    ],
    ans: 2,
    exp: "Pada 2-klorobutana, karbon nomor 2 mengikat 4 gugus berbeda: $-\\text{H}$, $-\\text{Cl}$, $-\\text{CH}_3$, dan $-\\text{CH}_2\\text{CH}_3$.",
  },
  {
    body: "Karbokation yang paling stabil di antara pilihan berikut adalah karbokation...",
    options: ["Metil", "Primer ($1^\\circ$)", "Sekunder ($2^\\circ$)", "Tersier ($3^\\circ$)"],
    ans: 3,
    exp: "Karbokation tersier paling stabil karena efek induksi dorong elektron dari tiga gugus alkil serta efek hiperkonjugasi.",
  },
];

const insertQStmt = db.prepare(
  "INSERT OR REPLACE INTO questions (id, quiz_id, position, body, options, answer_index, explanation) VALUES (?, ?, ?, ?, ?, ?, ?)",
);

qz1Questions.forEach((q, idx) => {
  insertQStmt.run(crypto.randomUUID(), qz1Id, idx, q.body, JSON.stringify(q.options), q.ans, q.exp);
});

// Insert Subject 2: Fisika Dasar
const s2Id = crypto.randomUUID();
db.prepare("INSERT OR REPLACE INTO subjects (id, name, created_at) VALUES (?, ?, ?)").run(
  s2Id,
  "Fisika Dasar",
  now,
);

// Summary 2
const sum2Id = crypto.randomUUID();
const sum2Content = `## Tujuan Pembelajaran

- Menjelaskan Tiga Hukum Gerak Newton.
- Mengaplikasikan diagram benda bebas untuk menyelesaikan persoalan gaya.
- Menghitung gaya gesek statis dan kinetis.

## Konsep Kunci

### Tiga Hukum Newton

1. **Hukum I (Kelembaman):** Bila gaya resultan nol, benda diam tetap diam, benda bergerak lurus beraturan tetap GLB ($\\sum \\vec{F} = 0$).
2. **Hukum II (Dinamika):** Percepatan sebanding dengan resultan gaya dan berbanding terbalik dengan massa ($\\sum \\vec{F} = m\\vec{a}$).
3. **Hukum III (Aksi-Reaksi):** Gaya interaksi dua benda sama besar dan berlawanan arah ($\\vec{F}_{\\text{aksi}} = -\\vec{F}_{\\text{reaksi}}$).

## Rumus Penting

Gaya gesek:

$$
f_s \\le \\mu_s N, \\quad f_k = \\mu_k N
$$

Usaha dan Teorema Energi Kinetik:

$$
W = \\int \\vec{F} \\cdot d\\vec{r} = \\Delta E_k = \\frac{1}{2}m v_2^2 - \\frac{1}{2}m v_1^2
$$

Hukum Kekekalan Energi Mekanik (tanpa gaya non-konservatif):

$$
E_{m1} = E_{m2} \\implies E_{k1} + E_{p1} = E_{k2} + E_{p2}
$$

## Contoh Soal

> Balok bermassa 5 kg ditarik dengan gaya mendatar 30 N di atas lantai dengan koefisien gesek $\\mu_k = 0.2$. Percepatan gravitasi $g = 10\\text{ m/s}^2$. Hitung percepatan balok!
> 
> **Penyelesaian:**
> - $N = mg = 5 \\times 10 = 50\\text{ N}$
> - $f_k = \\mu_k N = 0.2 \\times 50 = 10\\text{ N}$
> - $\\sum F = F - f_k = 30 - 10 = 20\\text{ N}$
> - $a = \\frac{\\sum F}{m} = \\frac{20}{5} = \\mathbf{4\\text{ m/s}^2}$
`;

db.prepare(
  "INSERT OR REPLACE INTO summaries (id, subject_id, title, content, created_at) VALUES (?, ?, ?, ?, ?)",
).run(sum2Id, s2Id, "Bab 2 – Dinamika Partikel & Hukum Newton", sum2Content, now);

// Quiz 2: 10 soal Fisika
const qz2Id = crypto.randomUUID();
db.prepare("INSERT OR REPLACE INTO quizzes (id, subject_id, title, created_at) VALUES (?, ?, ?, ?)").run(
  qz2Id,
  s2Id,
  "Latihan 2 – Hukum Newton & Dinamika",
  now,
);

const qz2Questions = [
  {
    body: "Benda bermassa 2 kg mengalami percepatan $3\\text{ m/s}^2$. Besar resultan gaya yang bekerja pada benda tersebut adalah...",
    options: ["1.5 N", "5 N", "6 N", "18 N"],
    ans: 2,
    exp: "$F = m \\cdot a = 2\\text{ kg} \\times 3\\text{ m/s}^2 = 6\\text{ N}$.",
  },
  {
    body: "Sebuah buku diletakkan di atas meja. Pasangan gaya aksi-reaksi menurut Hukum III Newton adalah...",
    options: [
      "Gaya berat buku dan gaya normal meja pada buku",
      "Gaya gravitasi bumi pada buku dan gaya gravitasi buku pada bumi",
      "Gaya normal meja pada buku dan gaya gesek lantai pada kaki meja",
      "Gaya berat buku dan percepatan gravitasi bumi",
    ],
    ans: 1,
    exp: "Gaya aksi-reaksi harus bekerja pada DUA benda berbeda. Gaya tarik gravitasi bumi pada buku berpasangan dengan gaya tarik buku pada bumi.",
  },
  {
    body: "Dimensi dari besaran gaya dalam sistem SI adalah...",
    options: ["[M][L][T]^-1", "[M][L][T]^-2", "[M][L]^2[T]^-2", "[M][L]^-1[T]^-2"],
    ans: 1,
    exp: "Gaya = massa x percepatan = $\\text{kg} \\cdot \\text{m/s}^2 = [\\text{M}][\\text{L}][\\text{T}]^{-2}$.",
  },
  {
    body: "Koefisien gesek kinetis ($\\mu_k$) selalu memiliki nilai yang...",
    options: [
      "Lebih besar dari koefisien gesek statis ($\\mu_s$)",
      "Sama dengan koefisien gesek statis ($\\mu_s$)",
      "Lebih kecil dari atau sama dengan koefisien gesek statis ($\\mu_s$)",
      "Selalu bernilai lebih dari 1",
    ],
    ans: 2,
    exp: "Pada umumnya $\\mu_k \\le \\mu_s$ karena gaya yang dibutuhkan untuk mempertahankan gerak lebih kecil daripada untuk memulai gerak.",
  },
  {
    body: "Satuan turunan joule (J) setara dengan...",
    options: ["$\\text{N} \\cdot \\text{m}$", "$\\text{N} / \\text{m}$", "$\\text{kg} \\cdot \\text{m/s}$", "$\\text{W} \\cdot \\text{s}^2$"],
    ans: 0,
    exp: "Usaha = gaya x perpindahan = $\\text{Newton} \\times \\text{meter} = \\text{Joule}$.",
  },
  {
    body: "Energi kinetik suatu benda bermassa $m$ dan berkecepatan $v$ berbanding lurus dengan...",
    options: ["$v$", "$v^2$", "$\\sqrt{v}$", "$1/v$"],
    ans: 1,
    exp: "$E_k = \\frac{1}{2} m v^2$, sehingga berbanding lurus dengan kuadrat kecepatan.",
  },
  {
    body: "Jika resultan gaya pada sebuah partikel nol, maka partikel tersebut pasti...",
    options: [
      "Diam",
      "Bergerak dengan kelajuan bertambah",
      "Diam atau bergerak lurus dengan kecepatan konstan",
      "Bergerak melingkar beraturan",
    ],
    ans: 2,
    exp: "Menurut Hukum I Newton, resultan gaya nol berarti percepatan nol; benda bisa diam atau GLB.",
  },
  {
    body: "Sebuah lift bermassa 500 kg bergerak naik dengan percepatan $2\\text{ m/s}^2$. Jika $g = 10\\text{ m/s}^2$, tegangan tali penarik lift adalah...",
    options: ["4000 N", "5000 N", "6000 N", "7000 N"],
    ans: 2,
    exp: "$T - mg = ma \\implies T = m(g + a) = 500 \\times (10 + 2) = 6000\\text{ N}$.",
  },
  {
    body: "Daya sesaat yang dihasilkan oleh gaya $\\vec{F}$ pada benda yang bergerak dengan kecepatan $\\vec{v}$ dirumuskan sebagai...",
    options: ["$P = \\vec{F} \\cdot \\vec{v}$", "$P = \\vec{F} \\times \\vec{v}$", "$P = F / v$", "$P = \\frac{1}{2} F v^2$"],
    ans: 0,
    exp: "Daya adalah perkalian titik antara gaya dan kecepatan: $P = \\vec{F} \\cdot \\vec{v}$.",
  },
  {
    body: "Sebuah pegas memiliki konstanta $k = 200\\text{ N/m}$. Energi potensial yang tersimpan saat pegas ditarik sejauh 0.1 m dari titik seimbangnya adalah...",
    options: ["0.5 J", "1.0 J", "2.0 J", "10 J"],
    ans: 1,
    exp: "$E_p = \\frac{1}{2} k x^2 = \\frac{1}{2} \\times 200 \\times (0.1)^2 = 100 \\times 0.01 = 1.0\\text{ Joule}$.",
  },
];

qz2Questions.forEach((q, idx) => {
  insertQStmt.run(crypto.randomUUID(), qz2Id, idx, q.body, JSON.stringify(q.options), q.ans, q.exp);
});

console.log("✓ Berhasil seed database:");
console.log(`  - 2 Matkul: Kimia Organik & Fisika Dasar`);
console.log(`  - 2 Ringkasan dengan rumus KaTeX lengkap`);
console.log(`  - 2 Set Soal, masing-masing 10 butir soal pilihan ganda lengkap dengan pembahasan`);
db.close();
