import assert from "node:assert/strict";
import test from "node:test";
import { formatBytes } from "../src/lib/utils.ts";

test("formatBytes memakai satuan biner yang ringkas", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(999), "999 B");
  assert.equal(formatBytes(1024), "1,0 KB");
  assert.equal(formatBytes(1536), "1,5 KB");
  assert.equal(formatBytes(1024 * 1024), "1,0 MB");
  assert.equal(formatBytes(3.5 * 1024 * 1024 * 1024), "3,5 GB");
});
