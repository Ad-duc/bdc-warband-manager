/*
 * File:        src/features/reader/book.ts
 * Role:        Editions of the printed French rules (#/rules/print and the
 *              PDF files built by scripts/build-rules-pdf.ts). The "book"
 *              edition follows the original: cover, epigraph, contents and
 *              the rules chapters, each opened by a title page. Three
 *              options add what only the translation has: the translator's
 *              sections at the end of each chapter, the change logs and the
 *              glossary. Pure helpers, no React.
 * Author:      Adrien Duclaud
 * Created:     2026-12-29
 * License:     MIT
 */

import type { Chapter } from "./chapters.ts";

export interface BookOptions {
  /** "Ajouts au glossaire" and "Notes du traducteur" at the end of each chapter. */
  translatorNotes: boolean;
  /** Change logs of the successive rules versions. */
  journals: boolean;
  /** English to French glossary. */
  glossary: boolean;
}

/** The edition closest to the original book. */
export const BOOK_EDITION: BookOptions = { translatorNotes: false, journals: false, glossary: false };

/** Everything the translation holds. */
export const COMPLETE_EDITION: BookOptions = { translatorNotes: true, journals: true, glossary: true };

/** Ready-made PDF files, served from "downloads/" next to the application. */
export const PDF_EDITIONS = [
  { id: "book", file: "black-death-city-regles-fr-livre.pdf", options: BOOK_EDITION },
  { id: "complete", file: "black-death-city-regles-fr-complet.pdf", options: COMPLETE_EDITION },
] as const;

export type PdfEditionId = (typeof PDF_EDITIONS)[number]["id"];

/** Chapters of an edition, in book order. */
export function bookChapters(chapters: readonly Chapter[], options: BookOptions): Chapter[] {
  return chapters.filter(
    (c) =>
      c.kind === "rules" ||
      (c.kind === "journal" && options.journals) ||
      (c.kind === "glossary" && options.glossary),
  );
}

const TRANSLATOR_SECTION = /^## (?:Ajouts au glossaire|Notes du traducteur)\s*$/m;

/**
 * Chapter without the translator's sections. They always close the file, so
 * everything from the first of them is dropped.
 */
export function stripTranslatorSections(markdown: string): string {
  const match = TRANSLATOR_SECTION.exec(markdown);
  return match === null ? markdown : `${markdown.slice(0, match.index).trimEnd()}\n`;
}

export interface ChapterParts {
  /** Text of the first-level title, as written in the Markdown. */
  title: string;
  /** Markdown between the title and the first section: mood text and summary. */
  lead: string;
  /** Markdown from the first second-level heading onwards. */
  body: string;
}

/** Splits a chapter into its title, its opening text and its sections. */
export function splitOpener(markdown: string): ChapterParts {
  const lines = markdown.split("\n");
  const titleAt = lines.findIndex((line) => line.startsWith("# "));
  if (titleAt < 0) return { title: "", lead: "", body: markdown };
  const title = (lines[titleAt] ?? "").slice(2).trim();
  const rest = lines.slice(titleAt + 1);
  const sectionAt = rest.findIndex((line) => line.startsWith("## "));
  if (sectionAt < 0) return { title, lead: rest.join("\n").trim(), body: "" };
  return {
    title,
    lead: rest.slice(0, sectionAt).join("\n").trim(),
    body: rest.slice(sectionAt).join("\n"),
  };
}

/** Block quotes of an opening text: the epigraph of the introduction. */
export function epigraph(lead: string): string {
  return lead
    .split("\n")
    .filter((line) => line.startsWith(">"))
    .join("\n");
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/** "Chapitre 3 - Scénarios" -> "III"; null for a title without a chapter number. */
export function chapterNumeral(title: string): string | null {
  const match = /^Chapitre (\d+)\b/.exec(title);
  if (match === null) return null;
  return ROMAN[Number(match[1]) - 1] ?? null;
}
