import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  createSeededRandom,
  FONT_URLS,
  generatePDF,
  hashSeed,
  hexToRgb,
  isLatinLike,
} from "../src/utils/pdf.ts";

const publicDir = path.resolve(import.meta.dirname, "../public");
const realFetch = globalThis.fetch;

before(() => {
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input.toString();
    if (!url.startsWith("/fonts/")) {
      throw new Error(`Unexpected fetch: ${url}`);
    }
    const data = readFileSync(path.join(publicDir, url));
    const buffer = data.buffer.slice(
      data.byteOffset,
      data.byteOffset + data.byteLength,
    );
    return {
      ok: true,
      status: 200,
      statusText: "OK",
      arrayBuffer: async () => buffer,
    } as Response;
  }) as typeof fetch;
});

after(() => {
  globalThis.fetch = realFetch;
});

describe("seeded random", () => {
  it("hashes deterministically and non-trivially", () => {
    assert.equal(hashSeed("seed"), hashSeed("seed"));
    assert.notEqual(hashSeed("seed"), hashSeed("other"));
    assert.equal(hashSeed(""), 2166136261);
  });

  it("produces the same sequence for the same seed", () => {
    const a = createSeededRandom("hello");
    const b = createSeededRandom("hello");
    const valuesA = Array.from({ length: 10 }, () => a());
    const valuesB = Array.from({ length: 10 }, () => b());
    assert.deepEqual(valuesA, valuesB);
    for (const value of valuesA) {
      assert.ok(value >= 0 && value < 1);
    }
  });

  it("produces different sequences for different seeds", () => {
    const a = Array.from({ length: 5 }, createSeededRandom("a"));
    const b = Array.from({ length: 5 }, createSeededRandom("b"));
    assert.notDeepEqual(a, b);
  });
});

describe("hexToRgb", () => {
  it("parses six-digit hex colors", () => {
    assert.deepEqual(hexToRgb("#ff0080"), { r: 255, g: 0, b: 128 });
    assert.deepEqual(hexToRgb("00ff10"), { r: 0, g: 255, b: 16 });
  });

  it("falls back to black for invalid colors", () => {
    assert.deepEqual(hexToRgb("#fff"), { r: 0, g: 0, b: 0 });
    assert.deepEqual(hexToRgb("not-a-color"), { r: 0, g: 0, b: 0 });
  });
});

describe("isLatinLike", () => {
  it("accepts supported ASCII characters", () => {
    for (const char of ["a", "Z", "7", "?", "!", "'", ",", "-", "|"]) {
      assert.equal(isLatinLike(char), true, char);
    }
  });

  it("rejects accents, emoji, and symbols handled by the fallback font", () => {
    for (const char of ["é", "😀", "@", "&", " "]) {
      assert.equal(isLatinLike(char), false, char);
    }
  });
});

describe("handwriting font assets", () => {
  it("embeds every handwriting font checked into public/fonts", () => {
    const diskFonts = readdirSync(path.join(publicDir, "fonts"))
      .filter((name) => name.startsWith("QE") && name.endsWith(".ttf"))
      .map((name) => `/fonts/${name}`)
      .sort();
    assert.deepEqual([...FONT_URLS].sort(), diskFonts);
    for (const url of [...FONT_URLS, "/fonts/Ubuntu-R.ttf"]) {
      assert.ok(existsSync(path.join(publicDir, url)), url);
    }
  });
});

describe("generatePDF", () => {
  it("creates a valid PDF with the expected seed determinism", async () => {
    const first = await generatePDF(
      "Hello world",
      14,
      14,
      24,
      5,
      "#000000",
      "seed-1",
    );
    const second = await generatePDF(
      "Hello world",
      14,
      14,
      24,
      5,
      "#000000",
      "seed-1",
    );
    assert.equal(new TextDecoder().decode(first.slice(0, 5)), "%PDF-");
    assert.deepEqual(first, second);
    const doc = await PDFDocument.load(first);
    assert.equal(doc.getPageCount(), 1);
  });

  it("starts a new page when short paragraphs overflow the page", async () => {
    const text = Array.from({ length: 140 }, () => "short line").join("\n");
    const bytes = await generatePDF(text, 14, 14, 24, 5, "#000000", "pages");
    const doc = await PDFDocument.load(bytes);
    assert.ok(doc.getPageCount() >= 2, `got ${doc.getPageCount()} pages`);
  });

  it("draws fallback-font characters without throwing", async () => {
    const bytes = await generatePDF(
      "Café & tea @ 50% 😀",
      14,
      14,
      24,
      5,
      "#112233",
      "unicode",
    );
    const doc = await PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), 1);
  });

  it("rejects invalid layout parameters", async () => {
    await assert.rejects(
      () => generatePDF("hi", Number.NaN, 14, 24, 5, "#000000", "seed"),
      RangeError,
    );
    await assert.rejects(
      () => generatePDF("hi", 14, 0, 24, 5, "#000000", "seed"),
      RangeError,
    );
    await assert.rejects(
      () => generatePDF("hi", 14, 14, -1, 5, "#000000", "seed"),
      RangeError,
    );
    await assert.rejects(
      () => generatePDF("hi", 14, 14, 24, -1, "#000000", "seed"),
      RangeError,
    );
  });
});
