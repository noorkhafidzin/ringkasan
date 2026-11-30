export interface SummaryTemplate {
  id: string;
  label: string;
  content: string;
}

export const SUMMARY_TEMPLATES: SummaryTemplate[] = [
  {
    id: "kosong",
    label: "Kosong",
    content: "",
  },
  {
    id: "ringkasan-bab",
    label: "Ringkasan Bab",
    content: `## Tujuan Pembelajaran

- 

## Konsep Kunci

- 

## Rumus Penting

$$
% Tulis rumus di sini
$$

## Contoh

> 

## Kesimpulan

`,
  },
  {
    id: "cornell",
    label: "Cornell Notes",
    content: `## Cue (Pertanyaan / Kata Kunci)

- 

## Notes (Catatan)

- 

## Summary (Ringkasan)

> 
`,
  },
  {
    id: "istilah",
    label: "Istilah & Definisi",
    content: `## Daftar Istilah

| Istilah | Definisi |
|---------|----------|
|         |          |
|         |          |
|         |          |
`,
  },
];
