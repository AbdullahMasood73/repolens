import type { CodeChunk } from "../types";

const TARGET_LINES = 120;
const OVERLAP_LINES = 20;

function makeChunk(lines: string[], start: number, end: number): CodeChunk {
  const content = lines.slice(start, end).join("\n");
  return { content, startLine: start + 1, endLine: end, tokenCount: Math.ceil(content.length / 4) };
}

export function chunkFileContent(content: string, path: string, language: string): CodeChunk[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  if (lines.length <= TARGET_LINES) return [makeChunk(lines, 0, lines.length)];

  if (language === "markdown") {
    const starts = lines.flatMap((line, index) => /^#{1,4}\s/.test(line) ? [index] : []);
    if (starts.length > 1) {
      if (lines.slice(0, starts[0]).some((line) => line.trim())) starts.unshift(0); // keep text before the first heading
      const chunks = starts.map((start, index) => makeChunk(lines, start, starts[index + 1] ?? lines.length));
      return chunks.flatMap((chunk) => chunk.endLine - chunk.startLine > 180
        ? chunkFileContent(chunk.content, path, "text").map((part) => ({
          ...part,
          startLine: part.startLine + chunk.startLine - 1,
          endLine: part.endLine + chunk.startLine - 1
        }))
        : [chunk]);
    }
  }

  const chunks: CodeChunk[] = [];
  for (let start = 0; start < lines.length; start += TARGET_LINES - OVERLAP_LINES) {
    const end = Math.min(lines.length, start + TARGET_LINES);
    chunks.push(makeChunk(lines, start, end));
    if (end === lines.length) break;
  }
  return chunks;
}
