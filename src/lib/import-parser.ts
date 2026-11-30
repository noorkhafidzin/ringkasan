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

  // Pisahkan soal berdasarkan baris kosong
  const blocks = raw
    .trim()
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  let globalLine = 0;

  for (const block of blocks) {
    const startLine = globalLine + 1;
    globalLine += block.split("\n").length + 1;

    const lines = block.split("\n").map((l) => l.trim());

    // Harus dimulai dengan Q:
    if (!lines[0]?.startsWith("Q:")) {
      errors.push({
        block: block.slice(0, 60),
        line: startLine,
        message: "Blok harus dimulai dengan Q:",
      });
      continue;
    }

    const bodyLines: string[] = [lines[0].slice(2).trim()];
    const options: string[] = [];
    let answerIndex = -1;
    let explanation = "";
    let inExplanation = false;
    let explLines: string[] = [];

    const optionRe = /^([A-Ea-e])\)/;
    let hasError = false;
    let errorMsg = "";

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];

      if (inExplanation) {
        if (line.toLowerCase().startsWith("pembahasan:")) {
          // already handled
        }
        explLines.push(line);
        continue;
      }

      if (line.toLowerCase().startsWith("pembahasan:")) {
        inExplanation = true;
        const after = line.slice("pembahasan:".length).trim();
        if (after) explLines.push(after);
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
          if (answerIndex !== -1) {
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
