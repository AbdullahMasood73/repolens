import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { chunkFileContent } from "../lib/rag/chunk";

describe("chunkFileContent", () => {
  it("preserves exact line ranges for small files", () => {
    const chunks = chunkFileContent("one\ntwo\nthree", "a.ts", "typescript");
    assert.equal(chunks[0].startLine, 1);
    assert.equal(chunks[0].endLine, 3);
  });
  it("creates overlapping line windows", () => {
    const chunks = chunkFileContent(Array.from({ length: 250 }, (_, i) => `line ${i + 1}`).join("\n"), "a.py", "python");
    assert.deepEqual(chunks.map((chunk) => [chunk.startLine, chunk.endLine]), [[1, 120], [101, 220], [201, 250]]);
  });
  it("chunks markdown at headings", () => {
    const chunks = chunkFileContent(["# First", "a", "## Second", "b", "## Third", "c", ...Array(120).fill("x")].join("\n"), "README.md", "markdown");
    assert.equal(chunks[0].startLine, 1);
    assert.equal(chunks[1].startLine, 3);
  });
  it("keeps markdown text that comes before the first heading", () => {
    const chunks = chunkFileContent(["intro text", "", "# First", "a", "## Second", ...Array(120).fill("x")].join("\n"), "README.md", "markdown");
    assert.deepEqual(chunks.map((chunk) => chunk.startLine), [1, 3, 5]);
    assert.match(chunks[0].content, /intro text/);
  });
});
