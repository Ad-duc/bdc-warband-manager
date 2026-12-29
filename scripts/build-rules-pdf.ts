/*
 * File:        scripts/build-rules-pdf.ts
 * Role:        Builds the ready-made PDF files of the French rules offered by
 *              the print view (#/rules/print): the book alone and the complete
 *              edition. Serves the built application (dist/), opens the print
 *              view in Chromium, ticks the options of each edition, prints it
 *              once to learn the page of every chapter, writes these numbers
 *              in the table of contents (whose entries become links) and
 *              saves the result in dist/downloads/.
 * Usage:       npm run build && npm run build:pdf
 *              PLAYWRIGHT_CHROMIUM_PATH selects a local Chromium binary.
 * Author:      Adrien Duclaud
 * Created:     2026-12-29
 * License:     MIT
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { preview } from "vite";
import { PDF_EDITIONS, type BookOptions } from "../src/features/reader/book.ts";
import fr from "../src/i18n/locales/fr.json" with { type: "json" };

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const OUT = join(DIST, "downloads");
const PORT = 4174;

const PDF = { format: "A4", preferCSSPageSize: true, printBackground: true } as const;

if (!existsSync(join(DIST, "index.html"))) {
  console.error("dist/index.html not found: run `npm run build` first");
  process.exit(1);
}

/** Number of pages of a PDF written by Chromium (its page objects are not compressed). */
function pageCount(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? []).length;
}

/** Ticks the options of an edition, by the label shown in the interface. */
async function pick(page: Page, options: BookOptions): Promise<void> {
  const labels = fr.reader.print.options;
  for (const key of ["translatorNotes", "journals", "glossary"] as const) {
    await page.getByLabel(labels[key], { exact: true }).setChecked(options[key]);
  }
}

const TARGET = "bdc-chapter-";

/**
 * Turns each entry of the table of contents into a link to its chapter.
 * Chromium then records every chapter as a named destination of the PDF,
 * which gives its page, and the contents of the PDF can be clicked.
 */
async function linkContents(page: Page): Promise<string[]> {
  return page.locator("[data-toc-page]").evaluateAll((nodes, target) => {
    return nodes.map((node) => {
      const id = node.getAttribute("data-toc-page") ?? "";
      const unit = document.querySelector(`[data-book-unit="${id}"]`);
      const title = node.previousElementSibling;
      if (unit === null || title === null) throw new Error(`No chapter for the contents entry ${id}`);
      unit.id = `${target}${id}`;
      const link = document.createElement("a");
      link.href = `#${target}${id}`;
      link.textContent = title.textContent;
      link.style.color = "inherit";
      link.style.textDecoration = "none";
      title.replaceChildren(link);
      return id;
    });
  }, TARGET);
}

/**
 * Page of every chapter, read in a PDF written by Chromium: page objects come
 * in page order, and each named destination points to its page object.
 */
function chapterPages(pdf: Buffer, chapters: readonly string[]): Map<string, number> {
  const text = pdf.toString("latin1");
  const pageOf = new Map<string, number>();
  let rank = 0;
  for (const match of text.matchAll(/(\d+) 0 obj\s*<<\/Type \/Page(?![A-Za-z])/g)) {
    rank += 1;
    pageOf.set(match[1] ?? "", rank);
  }
  const pages = new Map<string, number>();
  let previous = 0;
  for (const chapter of chapters) {
    const dest = new RegExp(`/${TARGET}${chapter} \\[(\\d+) 0 R`).exec(text);
    const first = dest === null ? undefined : pageOf.get(dest[1] ?? "");
    if (first === undefined || first <= previous) {
      throw new Error(`Page of the chapter "${chapter}" not found in the PDF`);
    }
    pages.set(chapter, first);
    previous = first;
  }
  return pages;
}

const server = await preview({ root: ROOT, preview: { port: PORT, strictPort: true } });
const base = server.resolvedUrls?.local[0];
if (base === undefined) throw new Error("The preview server gave no address");

const executablePath = process.env["PLAYWRIGHT_CHROMIUM_PATH"];
let browser: Browser | undefined;
try {
  browser = await chromium.launch(executablePath === undefined ? {} : { executablePath });
  mkdirSync(OUT, { recursive: true });
  for (const edition of PDF_EDITIONS) {
    const page = await browser.newPage();
    await page.goto(`${base}#/rules/print`);
    await page.getByTestId("rules-book").waitFor({ timeout: 60_000 });
    await pick(page, edition.options);
    await page.evaluate(async () => document.fonts.ready);
    // The title of the page becomes the title of the PDF document.
    await page.evaluate((title) => {
      document.title = title;
    }, `${fr.reader.print.coverTitle} - ${fr.reader.print.coverRules}`);

    // First pass to learn the page of each chapter, second pass with the numbers.
    const chapters = await linkContents(page);
    const pages = chapterPages(await page.pdf(PDF), chapters);
    await page.locator("[data-toc-page]").evaluateAll((nodes, firstPages) => {
      for (const node of nodes) {
        node.textContent = String(firstPages[node.getAttribute("data-toc-page") ?? ""] ?? "");
      }
    }, Object.fromEntries(pages));

    const pdf = await page.pdf(PDF);
    for (const [chapter, first] of chapterPages(pdf, chapters)) {
      if (pages.get(chapter) !== first) {
        throw new Error(`${edition.file}: the chapter "${chapter}" moved once the contents were numbered`);
      }
    }
    writeFileSync(join(OUT, edition.file), pdf);
    console.log(`${edition.file}: ${pageCount(pdf)} pages, ${Math.round(pdf.length / 1024)} KiB`);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
