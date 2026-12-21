/*
 * File:        tests/unit/scenarios.test.ts
 * Role:        Reading of Chapter 3 of the translation: scenario table (rolled
 *              with 2D6 since v1.20), shared rules, the nine scenarios with
 *              their phases, map legend, twist tables, battle groups and
 *              reinforcement rounds.
 * Author:      Adrien Duclaud
 * Created:     2026-10-13
 * License:     MIT
 */

import { describe, expect, it } from "vitest";
import {
  findScenario,
  parseScenarios,
  scenarioChapter,
  scenarioNumberForRoll,
  scenarioTableResult,
  twistDieSides,
} from "../../src/features/scenarios/scenarios.ts";

const chapter = scenarioChapter();

describe("scenario chapter", () => {
  it("reads the scenario table and the shared rules", () => {
    expect(chapter.title).toBe("Chapitre 3 - Scénarios");
    expect(chapter.table.map((r) => [r.from, r.to])).toEqual([
      [2, 3],
      [4, 4],
      [5, 5],
      [6, 6],
      [7, 7],
      [8, 8],
      [9, 9],
      [10, 10],
      [11, 12],
    ]);
    expect(chapter.table[4]?.label).toContain("Une rencontre mortelle");
    expect(chapter.shared.map((s) => s.title)).toEqual(["Groupes de combat", "Réserve", "Trésor"]);
    expect(chapter.shared[1]?.markdown).toContain("### Arrivée des renforts");
  });

  it("reads the nine scenarios in order (v1.20)", () => {
    expect(chapter.scenarios.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(chapter.scenarios.map((s) => s.originalTitle)).toEqual([
      "A Deadly Encounter",
      "Glimmers in the Dark",
      "No Quarter",
      "The Chapel",
      "The Find",
      "Street of Death",
      "Ruined Halls",
      "Burn the Witch",
      "Rumours of Relics",
    ]);
  });

  it("rolls the scenario table with 2D6 (v1.20, p. 35)", () => {
    expect(chapter.table.map((r) => r.number)).toEqual([8, 6, 4, 2, 1, 3, 5, 7, 9]);
    // Totals 2 to 12, in order: each total gives one scenario.
    const byTotal = [8, 8, 6, 4, 2, 1, 3, 5, 7, 9, 9];
    for (let first = 1; first <= 6; first += 1)
      for (let second = 1; second <= 6; second += 1)
        expect(scenarioNumberForRoll(chapter.table, first, second)).toBe(byTotal[first + second - 2]);
    expect(scenarioNumberForRoll(chapter.table, 6, 7)).toBeNull();
    expect(scenarioNumberForRoll(chapter.table, 0, 1)).toBeNull();
    expect([1, 6, 8, 9, 10].map((n) => scenarioTableResult(chapter.table, n))).toEqual([
      "7",
      "4",
      "2-3",
      "11-12",
      "",
    ]);
  });

  it("leaves a table row without a known scenario empty", () => {
    const parsed = parseScenarios(
      ["# Titre", "## Déterminer le scénario", "| 2 | Inconnu (*Unknown*) |", "| 3-4 | Sans terme |"].join(
        "\n",
      ),
    );
    expect(parsed.table).toEqual([
      { from: 2, to: 2, label: "Inconnu (*Unknown*)", number: null },
      { from: 3, to: 4, label: "Sans terme", number: null },
    ]);
    expect(scenarioNumberForRoll(parsed.table, 1, 1)).toBeNull();
    expect(scenarioNumberForRoll(parsed.table, 1, 2)).toBeNull();
  });

  it("cuts each scenario into phases, map and twists", () => {
    const first = findScenario(1);
    expect(first?.title).toBe("Une rencontre mortelle");
    expect(first?.intro).toContain("Deux bandes");
    expect(first?.phases.before.map((s) => s.title)).toEqual([
      "Le Rebondissement",
      "Le champ de bataille",
      "Groupes de combat",
      "Déploiement",
    ]);
    expect(first?.phases.during.map((s) => s.title)).toEqual([
      "Arrivée des renforts",
      "Remporter la bataille",
    ]);
    expect(first?.phases.campaign.map((s) => s.title)).toEqual(["Expérience bonus"]);
    expect(first?.phases.campaign[0]?.markdown).not.toContain("[Schéma");
    expect(first?.map).toMatch(/^\[Schéma/);
    expect(first?.map).toContain("- Point d'entrée");
    expect(first?.twists.map((t) => t.roll)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(first?.twists[0]?.title).toBe("L'orage menace");
  });

  it("finds the battle groups, the reinforcement rounds and the twist die", () => {
    expect(chapter.scenarios.map((s) => s.battleGroups)).toEqual([2, 3, 3, 3, 2, null, 3, 3, 2]);
    expect(findScenario(8)?.reinforcementRounds).toEqual([2, 3]);
    expect(findScenario(9)?.reinforcementRounds).toEqual([2]);
    expect(findScenario(8)?.twists.map((t) => t.title)).toEqual([
      "Vents hurlants",
      "Une lame dans les ténèbres",
      "Seaux d'eau",
      "Le Cadavre curieux",
      "La Lune rouge se lève",
      "La Sorcière parle",
    ]);
    expect(findScenario(9)?.phases.during.map((s) => s.title)).toEqual([
      "Arrivée des renforts",
      "Revendiquer les chambres fortes",
      "Ouvrir les chambres fortes",
      "Remporter la bataille",
    ]);
    expect(findScenario(1)?.reinforcementRounds).toEqual([3]);
    expect(findScenario(4)?.reinforcementRounds).toEqual([2]);
    expect(findScenario(5)?.reinforcementRounds).toEqual([2, 3]);
    expect(findScenario(6)?.reinforcementRounds).toEqual([2, 3]);
    expect(findScenario(7)?.reinforcementRounds).toEqual([2]);
    expect(findScenario(7)?.twistDie).toBe("1D3");
    expect(findScenario(7)?.twists.map((t) => t.title)).toEqual([
      "Hospice de pestiférés",
      "Domaine de l'alchimiste",
      "Maison de guilde",
    ]);
    const chapel = findScenario(4);
    expect(chapel?.twistDie).toBe("1D3");
    expect(chapel === undefined ? 0 : twistDieSides(chapel)).toBe(3);
    expect(chapel?.twists).toHaveLength(3);
  });

  it("keeps the extra headings of a twist in its text and skips translator sections", () => {
    const parsed = parseScenarios(
      [
        "# Titre",
        "Intro",
        "## Scénario I - Essai (*Scenario I - Test*)",
        "### Rebondissements (*Twists*) - 1D6",
        "#### Détail orphelin",
        "#### 1 - Premier (*First*)",
        "Texte",
        "##### Précision",
        "Suite",
        "### Autre partie",
        "#### Ignorée",
        "Rien",
        "## Notes du traducteur",
        "#### Note",
      ].join("\n"),
    );
    const s = parsed.scenarios[0];
    expect(s?.twists).toEqual([{ roll: 1, title: "Premier", markdown: "Texte\n\n**Précision**\nSuite" }]);
    expect(s?.phases.before).toEqual([]);
    expect(parsed.shared).toEqual([]);
    expect(s === undefined ? 0 : twistDieSides({ ...s, twistDie: "" })).toBe(1);
  });

  it("copes with an empty file", () => {
    expect(parseScenarios("no heading")).toMatchObject({ title: "", intro: "no heading", scenarios: [] });
  });
});
