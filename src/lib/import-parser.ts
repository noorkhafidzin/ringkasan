export interface ParsedQuestion {
  body: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ParseResult {
  valid: ParsedQuestion[];
  errors: Array<{ block: string; line: number; message: string }>;
}

/**
 * Parse format import soal:
 *
 * Q: Rumus kimia air?
 * A) H2O *
 * B) CO2
 * C) NaCl
 * Pembahasan: Air tersusun dari 2 atom H dan 1 atom O.
 */
export function parseImport(raw: string): ParseResult {
  const valid: ParsedQuestion[] = [];
  const errors: ParseResult["errors"] = [];

  // Normalisasi line-ending (CRLF / CR -> LF) agar kompatibel lintas OS dan input browser
  const normalized = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // Pisahkan soal berdasarkan satu atau lebih baris kosong
  const blocks = normalized
    .trim()
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  let globalLine = 0;

  for (const block of blocks) {
    const startLine = globalLine + 1;
    globalLine += block.split("\n").length + 1;

    const lines = block.split("\n").map((l) => l.trim());

    // Abaikan blok komentar/instruksi yang tidak mengandung Q:
    if (!lines.some((l) => l.startsWith("Q:") || l.startsWith("q:"))) {
      if (lines.every((l) => l.startsWith("#") || l.startsWith("//") || !l)) {
        continue;
      }
    }

    // Jika ada komentar di awal blok sebelum Q:, cari baris pertama yang mulai dengan Q:
    const qIndex = lines.findIndex((l) => l.startsWith("Q:") || l.startsWith("q:"));
    if (qIndex === -1) {
      errors.push({
        block: block.slice(0, 60),
        line: startLine,
        message: "Blok harus dimulai dengan Q:",
      });
      continue;
    }

    const effectiveLines = lines.slice(qIndex);
    const bodyLines: string[] = [effectiveLines[0].slice(2).trim()];
    const options: string[] = [];
    let answerIndex = -1;
    let explanation = "";
    let inExplanation = false;
    let explLines: string[] = [];

    const optionRe = /^([A-Ea-e])\)/;
    let hasError = false;
    let errorMsg = "";

    for (let i = 1; i < effectiveLines.length; i++) {
      const line = effectiveLines[i];

      if (inExplanation) {
        explLines.push(line);
        continue;
      }

      if (line.toLowerCase().startsWith("pembahasan:")) {
        inExplanation = true;
        const after = line.slice("pembahasan:".length).trim();
        if (after) explLines.push(after);
        continue;
      }

      // Deteksi baris Kunci: B atau Jawaban: B
      const keyMatch = line.match(/^(?:kunci|jawaban)\s*:\s*([A-Ea-e])/i);
      if (keyMatch) {
        const keyLetter = keyMatch[1].toUpperCase();
        const optIdx = keyLetter.charCodeAt(0) - 65;
        if (answerIndex !== -1 && answerIndex !== optIdx) {
          hasError = true;
          errorMsg = "Kunci jawaban bertentangan dengan tanda * pada opsi";
          break;
        }
        answerIndex = optIdx;
        continue;
      }

      if (optionRe.test(line)) {
        const starMarked = line.endsWith(" *") || line.endsWith("*");
        const optText = line
          .replace(optionRe, "")
          .trim()
          .replace(/\s*\*$/, "")
          .trim();

        if (starMarked) {
          if (answerIndex !== -1 && answerIndex !== options.length) {
            hasError = true;
            errorMsg = "Hanya boleh ada satu opsi yang ditandai *";
            break;
          }
          answerIndex = options.length;
        }
        options.push(optText);
      } else {
        // Lanjutkan body soal (bisa multi-baris)
        bodyLines.push(line);
      }
    }

    explanation = explLines.join("\n").trim();

    if (hasError) {
      errors.push({ block: block.slice(0, 60), line: startLine, message: errorMsg });
      continue;
    }

    const body = bodyLines.join("\n").trim();

    if (!body) {
      errors.push({ block: block.slice(0, 60), line: startLine, message: "Teks soal kosong" });
      continue;
    }

    if (options.length < 2) {
      errors.push({
        block: block.slice(0, 60),
        line: startLine,
        message: `Minimal 2 opsi diperlukan (ditemukan ${options.length})`,
      });
      continue;
    }

    if (options.length > 5) {
      errors.push({
        block: block.slice(0, 60),
        line: startLine,
        message: `Maksimal 5 opsi (ditemukan ${options.length})`,
      });
      continue;
    }

    if (answerIndex === -1) {
      errors.push({
        block: block.slice(0, 60),
        line: startLine,
        message: "Tidak ada opsi yang ditandai sebagai jawaban (*)",
      });
      continue;
    }

    valid.push({ body, options, answerIndex, explanation });
  }

  return { valid, errors };
}
