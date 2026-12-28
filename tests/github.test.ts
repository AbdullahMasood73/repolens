import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectLanguage, parseGitHubUrl, shouldIndexFile } from "../lib/github";

describe("parseGitHubUrl", () => {
  it("extracts owner and repo", () => assert.deepEqual(parseGitHubUrl("https://github.com/openai/openai-node"), { owner: "openai", repo: "openai-node" }));
  it("supports .git suffix", () => assert.equal(parseGitHubUrl("https://github.com/a/b.git").repo, "b"));
  it("rejects non-repository URLs", () => assert.throws(() => parseGitHubUrl("https://example.com/a/b")));
});

describe("shouldIndexFile", () => {
  it("allows supported code and special files", () => {
    assert.equal(shouldIndexFile("src/app.ts", 50), true);
    assert.equal(shouldIndexFile("Dockerfile", 50), true);
    assert.equal(shouldIndexFile(".env.example", 50), true);
  });
  it("rejects ignored, generated, and oversized files", () => {
    assert.equal(shouldIndexFile("node_modules/pkg/index.js", 50), false);
    assert.equal(shouldIndexFile("public/logo.png", 50), false);
    assert.equal(shouldIndexFile("src/app.min.js", 50), false);
    assert.equal(shouldIndexFile("src/app.ts", 300_000), false);
  });
});

describe("detectLanguage", () => {
  it("detects common languages", () => {
    assert.equal(detectLanguage("app/page.tsx"), "typescript");
    assert.equal(detectLanguage("README.md"), "markdown");
    assert.equal(detectLanguage("Dockerfile"), "dockerfile");
  });
});
