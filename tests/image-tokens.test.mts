import assert from "node:assert/strict";
import test from "node:test";
import {
  altFromFileName,
  buildImageToken,
  hasImageToken,
  imageTokenIndices,
  referencedImageNames,
  replaceImageTokens,
} from "../src/lib/image-tokens.ts";

test("alt text berasal dari nama file dan aman untuk Markdown", () => {
  assert.equal(altFromFileName("Grafik [Ion].png"), "Grafik \\[Ion\\]");
  assert.equal(altFromFileName("path\\gambar.webp"), "path\\\\gambar");
  assert.equal(altFromFileName(".jpg"), "gambar");
});

test("token dibuat dengan indeks dan nama file", () => {
  assert.equal(buildImageToken(2, "Grafik 1.png"), "![Grafik 1](upload:2)");
});

test("parser token mengembalikan indeks unik yang terurut", () => {
  const content = "![a](upload:2) ![b](upload:0) ![a](upload:2)";
  assert.deepEqual(imageTokenIndices(content), [0, 2]);
});

test("parser memahami alt text yang di-escape", () => {
  const content = "![Grafik \\[Ion\\]](upload:0)";
  assert.deepEqual(imageTokenIndices(content), [0]);
  assert.equal(replaceImageTokens(content, ["/api/uploads/a.png"]), "![Grafik \\[Ion\\]](/api/uploads/a.png)");
});

test("token yang tidak dikenal dibiarkan", () => {
  const content = "![a](upload:1) ![b](upload:5)";
  assert.equal(replaceImageTokens(content, ["/api/uploads/a.png"]), content);
  assert.equal(hasImageToken(content), true);
  assert.equal(hasImageToken("![a](/api/uploads/a.png)"), false);
});

test("nama berkas diambil dari konten dan dibatasi pemiliknya", () => {
  const content = [
    "![a](/api/uploads/aaaa-1111.png)",
    "![b](/api/uploads/bbbb-2222.jpg)",
    "![c](/api/uploads/aaaa-1111.png)",
  ].join("\n");

  assert.deepEqual(referencedImageNames(content), ["aaaa-1111.png", "bbbb-2222.jpg"]);
  assert.deepEqual(referencedImageNames(content, "aaaa"), ["aaaa-1111.png"]);
});
