import assert from "node:assert/strict";
import test from "node:test";
import { parseHeadings, slugifyHeading } from "../src/lib/markdown-utils.ts";

test("parseHeadings membaca heading dengan line ending LF", () => {
  const headings = parseHeadings("# Judul\n\n## Bagian\n");
  assert.deepEqual(
    headings.map((h) => [h.level, h.id, h.text]),
    [
      [1, "judul", "Judul"],
      [2, "bagian", "Bagian"],
    ],
  );
});

test("parseHeadings tetap membaca heading dengan line ending CRLF", () => {
  const headings = parseHeadings("# Judul\r\n\r\n## Bagian\r\n");
  assert.deepEqual(
    headings.map((h) => [h.level, h.id, h.text]),
    [
      [1, "judul", "Judul"],
      [2, "bagian", "Bagian"],
    ],
  );
});

test("parseHeadings mengabaikan heading di dalam code block", () => {
  const headings = parseHeadings("# Luar\n```\n# Dalam\n```\n## Setelah");
  assert.deepEqual(
    headings.map((h) => h.text),
    ["Luar", "Setelah"],
  );
});

test("slugifyHeading konsisten untuk id heading", () => {
  assert.equal(slugifyHeading("Modul 1: Konsep Dasar"), "modul-1-konsep-dasar");
});
