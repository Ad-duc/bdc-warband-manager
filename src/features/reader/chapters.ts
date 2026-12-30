/*
 * File:        src/features/reader/chapters.ts
 * Role:        Chapters of the French translation shown by the rules reader,
 *              in book order, with a loader for each Markdown file of
 *              sources/fr. Files are bundled as separate chunks, loaded on
 *              demand and precached for offline use.
 * Author:      Adrien Duclaud
 * Created:     2026-10-12
 * License:     MIT (code). The rules text belongs to its author, see README.
 */

export interface Chapter {
  /** Stable id used in the address: "#/rules/<id>". */
  id: string;
  /** File name in sources/fr. */
  file: string;
  /** Short French title for the navigation. */
  title: string;
  /**
   * Part of the book: the rules themselves (as in the original), a change
   * log of the translation, or the glossary. The print view leaves the last
   * two out unless they are asked for.
   */
  kind: ChapterKind;
}

export type ChapterKind = "rules" | "journal" | "glossary";

/** Book order: introduction, chapters, factions, reference, change log, glossary. */
export const CHAPTERS: readonly Chapter[] = [
  { id: "introduction", file: "01_introduction.md", title: "Introduction", kind: "rules" },
  { id: "concepts-de-base", file: "02_concepts-de-base.md", title: "Concepts de base", kind: "rules" },
  { id: "batailles", file: "03_batailles.md", title: "Batailles", kind: "rules" },
  { id: "scenarios", file: "04_scenarios.md", title: "Scénarios", kind: "rules" },
  { id: "bandes", file: "05_bandes-regles-generales.md", title: "Bandes : règles générales", kind: "rules" },
  {
    id: "guild-mercenaries",
    file: "06_guild-mercenaries.md",
    title: "Mercenaires de la Guilde",
    kind: "rules",
  },
  { id: "verminkin", file: "07_verminkin.md", title: "Vermineux", kind: "rules" },
  { id: "death-covens", file: "08_death-covens.md", title: "Cabales de la Mort", kind: "rules" },
  {
    id: "the-blighted-cloister",
    file: "09_the-blighted-cloister.md",
    title: "Le Cloître gangrené",
    kind: "rules",
  },
  { id: "nachtwraiths", file: "13_nachtwraiths.md", title: "Spectres de la Nuit", kind: "rules" },
  { id: "campagnes", file: "12_campagne.md", title: "Campagnes", kind: "rules" },
  { id: "reference", file: "10_aide-de-jeu.md", title: "Référence", kind: "rules" },
  {
    id: "journal-1-21",
    file: "11_journal-modifications-1.21.md",
    title: "Modifications de la v1.21",
    kind: "journal",
  },
  {
    id: "journal-1-20",
    file: "11_journal-modifications-1.20.md",
    title: "Modifications de la v1.20",
    kind: "journal",
  },
  {
    id: "journal-1-11",
    file: "11_journal-modifications-1.11.md",
    title: "Modifications de la v1.11",
    kind: "journal",
  },
  {
    id: "journal-1-10",
    file: "11_journal-modifications-1.10.md",
    title: "Modifications de la v1.10",
    kind: "journal",
  },
  {
    id: "journal-1-03",
    file: "11_journal-modifications-1.03.md",
    title: "Modifications de la v1.03",
    kind: "journal",
  },
  { id: "glossaire", file: "00_glossaire.md", title: "Glossaire VO - VF", kind: "glossary" },
];

const loaders = import.meta.glob<string>("../../../sources/fr/[0-9][0-9]_*.md", {
  query: "?raw",
  import: "default",
});

export function findChapter(id: string | null): Chapter | undefined {
  return id === null ? CHAPTERS[0] : CHAPTERS.find((c) => c.id === id);
}

/** Markdown text of a chapter. */
export async function loadChapter(chapter: Chapter): Promise<string> {
  const load = loaders[`../../../sources/fr/${chapter.file}`];
  if (load === undefined) throw new Error(`Missing translation file ${chapter.file}`);
  return load();
}
