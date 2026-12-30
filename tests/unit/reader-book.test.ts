/*
 * File:        tests/unit/reader-book.test.ts
 * Role:        Tests of the printed rule book: editions and their chapters,
 *              translator's sections left out, title page of a chapter,
 *              epigraph, scenario maps and their place in a rendered chapter.
 * Author:      Adrien Duclaud
 * Created:     2026-12-29
 * License:     MIT
 */

import { describe, expect, it } from "vitest";
import {
  BOOK_EDITION,
  COMPLETE_EDITION,
  PDF_EDITIONS,
  bookChapters,
  chapterNumeral,
  epigraph,
  splitOpener,
  stripTranslatorSections,
} from "../../src/features/reader/book.ts";
import { CHAPTERS, loadChapter } from "../../src/features/reader/chapters.ts";
import { renderChapter } from "../../src/features/reader/markdown.ts";
import { SCENARIO_MAP_COUNT, scenarioMapSvg } from "../../src/features/reader/scenario-maps.ts";

describe("editions of the printed book", () => {
  it("keeps only the rules chapters in the book edition", () => {
    const ids = bookChapters(CHAPTERS, BOOK_EDITION).map((c) => c.id);
    expect(ids).toHaveLength(12);
    expect(ids[0]).toBe("introduction");
    expect(ids.at(-1)).toBe("reference");
    expect(ids.some((id) => id.startsWith("journal") || id === "glossaire")).toBe(false);
  });

  it("adds the change logs and the glossary on request, in book order", () => {
    expect(bookChapters(CHAPTERS, COMPLETE_EDITION)).toEqual([...CHAPTERS]);
    const journals = bookChapters(CHAPTERS, { ...BOOK_EDITION, journals: true });
    expect(journals.filter((c) => c.kind === "journal")).toHaveLength(5);
    expect(journals.some((c) => c.kind === "glossary")).toBe(false);
    const glossary = bookChapters(CHAPTERS, { ...BOOK_EDITION, glossary: true });
    expect(glossary.at(-1)?.id).toBe("glossaire");
    expect(glossary).toHaveLength(13);
  });

  it("offers one PDF file per ready-made edition", () => {
    expect(PDF_EDITIONS.map((e) => e.id)).toEqual(["book", "complete"]);
    expect(new Set(PDF_EDITIONS.map((e) => e.file)).size).toBe(2);
    for (const edition of PDF_EDITIONS) expect(edition.file).toMatch(/^[a-z0-9-]+\.pdf$/);
  });
});

describe("translator's sections", () => {
  const chapter =
    "# Titre\n\nTexte.\n\n## Section\n\nRègle.\n\n## Ajouts au glossaire\n\n| a | b |\n\n## Notes du traducteur\n\n- note\n";

  it("drops everything from the first translator's section", () => {
    expect(stripTranslatorSections(chapter)).toBe("# Titre\n\nTexte.\n\n## Section\n\nRègle.\n");
  });

  it("drops the translator's notes alone", () => {
    expect(stripTranslatorSections("## Section\n\nRègle.\n\n## Notes du traducteur\n\n- note\n")).toBe(
      "## Section\n\nRègle.\n",
    );
  });

  it("leaves a chapter without such sections as it is", () => {
    expect(stripTranslatorSections("# Titre\n\n## Notes de jeu\n\nTexte.\n")).toBe(
      "# Titre\n\n## Notes de jeu\n\nTexte.\n",
    );
  });

  it("finds these sections at the end of every rules chapter of the translation", async () => {
    for (const chapter of CHAPTERS.filter((c) => c.kind === "rules")) {
      const markdown = await loadChapter(chapter);
      const kept = stripTranslatorSections(markdown);
      expect(kept.length, chapter.file).toBeLessThan(markdown.length);
      expect(kept, chapter.file).not.toMatch(/^## (Ajouts au glossaire|Notes du traducteur)/m);
      // Nothing but translator's sections is cut off.
      const cut = markdown.slice(kept.trimEnd().length);
      const headings = cut.match(/^## .*$/gm) ?? [];
      expect(
        headings.every((h) => /^## (Ajouts au glossaire|Notes du traducteur)\s*$/.test(h)),
        chapter.file,
      ).toBe(true);
    }
  });
});

describe("title page of a chapter", () => {
  it("splits the title, the opening text and the sections", () => {
    const parts = splitOpener(
      "# Chapitre 2 - Batailles (*Battles*)\n\n**Ambiance.**\n\nRésumé.\n\n## Mise en place\n\nTexte.\n",
    );
    expect(parts.title).toBe("Chapitre 2 - Batailles (*Battles*)");
    expect(parts.lead).toBe("**Ambiance.**\n\nRésumé.");
    expect(parts.body).toBe("## Mise en place\n\nTexte.\n");
  });

  it("handles a chapter without sections or without a title", () => {
    expect(splitOpener("# Titre\n\nTexte seul.\n")).toEqual({
      title: "Titre",
      lead: "Texte seul.",
      body: "",
    });
    expect(splitOpener("## Section\n\nTexte.\n")).toEqual({
      title: "",
      lead: "",
      body: "## Section\n\nTexte.\n",
    });
  });

  it("writes the chapter number in Roman numerals", () => {
    expect(chapterNumeral("Chapitre 1 - Concepts de base")).toBe("I");
    expect(chapterNumeral("Chapitre 4 - Bandes")).toBe("IV");
    expect(chapterNumeral("Chapitre 6 - Référence")).toBe("VI");
    expect(chapterNumeral("Vermineux")).toBeNull();
    expect(chapterNumeral("Chapitre 42 - Trop loin")).toBeNull();
  });

  it("keeps the block quotes of the opening text as the epigraph", () => {
    expect(epigraph("Par Sam Pearson\n\n> Vers un.\n>\n> Vers deux.\n\nSuite.")).toBe(
      "> Vers un.\n>\n> Vers deux.",
    );
    expect(epigraph("Pas de citation.")).toBe("");
  });

  it("finds the epigraph of the book in the introduction", async () => {
    const introduction = CHAPTERS.find((c) => c.id === "introduction");
    if (introduction === undefined) throw new Error("No introduction chapter");
    const quote = epigraph(splitOpener(await loadChapter(introduction)).lead);
    expect(quote).toContain("voyageur");
    expect(quote.split("\n").every((line) => line.startsWith(">"))).toBe(true);
  });
});

describe("scenario maps", () => {
  it("draws one map for each of the nine scenarios", () => {
    expect(SCENARIO_MAP_COUNT).toBe(9);
    for (let scenario = 1; scenario <= 9; scenario += 1) {
      const svg = scenarioMapSvg(scenario, "Carte");
      expect(svg, `scenario ${scenario}`).toMatch(
        /^<svg class="scenario-map" [^>]*role="img" aria-label="Carte">/,
      );
      expect(svg).toMatch(/<\/svg>$/);
    }
    expect(scenarioMapSvg(0, "Carte")).toBeUndefined();
    expect(scenarioMapSvg(10, "Carte")).toBeUndefined();
  });

  it("escapes the description used as the name of the image", () => {
    expect(scenarioMapSvg(1, 'Zone de 12" <centre> & coins')).toContain(
      'aria-label="Zone de 12&quot; &lt;centre&gt; &amp; coins"',
    );
  });

  it("shows the measurements given by the rules (v1.21)", () => {
    const radii = [12, 12, 9, 9, 6, null, 6, 6, 12];
    radii.forEach((radius, index) => {
      const svg = scenarioMapSvg(index + 1, "Carte") ?? "";
      const zones = svg.match(/class="map-zone"/g) ?? [];
      if (radius === null) {
        expect(zones).toHaveLength(0);
        return;
      }
      expect(zones).toHaveLength(2);
      expect(svg).toContain(`A${radius} ${radius} 0 0 1`);
    });
    // I: 6" around the centre. II: 8". III: 6", no control. IV: 12" by 16". V: 8" by 8".
    expect(scenarioMapSvg(1, "")).toContain('<circle class="map-area" cx="18" cy="18" r="6"/>');
    expect(scenarioMapSvg(1, "")).toContain("Tenir");
    expect(scenarioMapSvg(2, "")).toContain('<circle class="map-area" cx="18" cy="18" r="8"/>');
    expect(scenarioMapSvg(3, "")).toContain('r="6"');
    expect(scenarioMapSvg(3, "")).toContain("Zone sans");
    expect(scenarioMapSvg(4, "")).toContain('<rect class="map-area" x="12" y="10" width="12" height="16"/>');
    expect(scenarioMapSvg(5, "")).toContain('<rect class="map-area" x="14" y="14" width="8" height="8"/>');
    // VI: the street, the escape edge on a 6 and the 18" the hit starts beyond.
    const street = scenarioMapSvg(6, "") ?? "";
    expect(street).toContain("6 - Bord d'évasion");
    expect(street).toContain('>18"<');
    expect(street).not.toContain("Point d'entrée");
    for (const edge of ["2-3", "4-5", ">1<"]) expect(street).toContain(edge);
    // VII: a 12" courtyard and four 8" halls. VIII: a 12" town square and the pyre.
    const halls = scenarioMapSvg(7, "") ?? "";
    expect(halls.match(/width="8" height="8"/g)).toHaveLength(4);
    expect(halls).toContain('x="12" y="12" width="12" height="12"');
    const witch = scenarioMapSvg(8, "") ?? "";
    expect(witch).toContain('<rect class="map-area" x="12" y="12" width="12" height="12"/>');
    expect(witch).toContain("Le Bûcher");
  });

  it("gives four entry points to every map but the last, which has two (v1.21)", () => {
    for (let scenario = 1; scenario <= 9; scenario += 1) {
      const entries = (scenarioMapSvg(scenario, "") ?? "").match(/Point d'entrée/g) ?? [];
      expect(entries, `scenario ${scenario}`).toHaveLength(scenario === 6 ? 0 : scenario === 9 ? 2 : 4);
    }
  });

  it("places each vault 8 inches across and 8 inches up or down from the centre (v1.21)", () => {
    const relics = scenarioMapSvg(9, "") ?? "";
    expect(relics).toContain('points="26,8.8 27.2,10 26,11.2 24.8,10"');
    expect(relics).toContain('points="10,24.8 11.2,26 10,27.2 8.8,26"');
    expect(relics.match(/>8"</g)).toHaveLength(4);
    expect(relics.match(/Chambre forte/g)).toHaveLength(2);
  });
});

describe("figures in a rendered chapter", () => {
  const markdown = [
    "## Scénario",
    "",
    "[Schéma : carte du champ de bataille (*battlefield*), vue de dessus.]",
    "",
    "- Point d'entrée (*Entry Point*)",
    '- 12", rayon',
    "",
    "Suite du texte.",
    "",
    "[Schéma : un combattant (*fighter*).]",
    "",
  ].join("\n");

  it("leaves the descriptions as text without a figure option", () => {
    const { html } = renderChapter(markdown);
    expect(html).toContain("<p>[Schéma : carte du champ de bataille, vue de dessus.]</p>");
    expect(html).not.toContain("<figure");
  });

  it("puts the figure in place of the description and of its legend", () => {
    const seen: [number, string][] = [];
    const { html } = renderChapter(markdown, {
      figure: (index, description) => {
        seen.push([index, description]);
        return index === 0 ? { html: "<svg>map</svg>" } : undefined;
      },
    });
    expect(seen).toEqual([
      [0, "Schéma : carte du champ de bataille, vue de dessus."],
      [1, "Schéma : un combattant."],
    ]);
    expect(html).toContain('<figure class="reader-figure"><svg>map</svg></figure>');
    expect(html).not.toContain("Point d'entrée");
    expect(html).toContain("<p>Suite du texte.</p>");
    // A description without a drawing stays as text.
    expect(html).toContain("<p>[Schéma : un combattant.]</p>");
  });

  it("keeps the legend under the figure when asked to", () => {
    const { html } = renderChapter(markdown, {
      originalTerms: "tooltip",
      figure: (index) => (index === 0 ? { html: "<svg>map</svg>", keepLegend: true } : undefined),
    });
    expect(html).toContain('<figure class="reader-figure"><svg>map</svg></figure>');
    expect(html).toContain("<ul>");
    expect(html).toContain('data-vo="VO : Entry Point"');
  });

  it("draws the nine maps of the scenarios chapter of the translation", async () => {
    const scenarios = CHAPTERS.find((c) => c.id === "scenarios");
    if (scenarios === undefined) throw new Error("No scenarios chapter");
    let asked = 0;
    const { html } = renderChapter(stripTranslatorSections(await loadChapter(scenarios)), {
      figure: (index, description) => {
        asked += 1;
        const svg = scenarioMapSvg(index + 1, description);
        return svg === undefined ? undefined : { html: svg };
      },
    });
    expect(asked).toBe(9);
    expect(html.match(/<figure class="reader-figure"><svg class="scenario-map"/g)).toHaveLength(9);
    expect(html).not.toContain("[Schéma");
  });
});
