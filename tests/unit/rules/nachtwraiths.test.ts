/*
 * File:        tests/unit/rules/nachtwraiths.test.ts
 * Role:        Nachtwraiths specific rules (playtest v1.20): the twelve
 *              profiles, origin limits, wargear included in the recruit cost,
 *              Hollow Existence (no experience), skills reserved to the Wraith
 *              keyword, list prices that differ from the weapon table and the
 *              missing name table.
 * Author:      Adrien Duclaud
 * Created:     2026-12-06
 * License:     MIT
 */

import { describe, expect, it } from "vitest";
import {
  findFaction,
  gainsNoExperience,
  indexFaction,
  profileLimit,
  validateWarband,
  wargearPrice,
  warbandRating,
  type Diagnostic,
  type ValidationMode,
} from "../../../src/rules/index.ts";
import type { FighterProfile, Warband, WarbandFighter } from "../../../src/data/schema.ts";
import { cloneData, data, fighter, warband, withFighter } from "../../fixtures/warbands.ts";

const faction = findFaction(data, "nachtwraiths");
if (faction === undefined) throw new Error("Nachtwraiths data missing");
const index = indexFaction(data.common, faction);

function profile(id: string): FighterProfile {
  const p = index.fighters.get(id);
  if (p === undefined) throw new Error(`Unknown profile ${id}`);
  return p;
}

const run = (w: Warband, mode: ValidationMode = "recruitment"): Diagnostic[] =>
  validateWarband(w, data, mode);
const codes = (w: Warband, mode: ValidationMode = "recruitment"): string[] => run(w, mode).map((d) => d.code);

const wraith = (i: number): WarbandFighter =>
  fighter("wraith", { instanceId: `w${i}`, wargearIds: ["sword"], experience: 23 });
const wretch = (i: number): WarbandFighter =>
  fighter("grave-wretch", { instanceId: `g${i}`, wargearIds: ["dagger"], experience: 0 });

/** Massacred Hamlet reference warband: 983 silver spent. */
function massacredHamlet(): Warband {
  return warband(
    [
      fighter("wraith-lord", {
        instanceId: "lord",
        wargearIds: ["scythe"],
        skillIds: ["phantom-strike", "incorporeal"],
        experience: 63,
      }),
      fighter("wraith-champion", {
        instanceId: "champion",
        wargearIds: ["zweihander"],
        skillIds: ["tough-bastard"],
        experience: 42,
      }),
      ...[1, 2, 3, 4].map(wraith),
      ...[1, 2, 3, 4].map(wretch),
      fighter("spectral-horseman", {
        instanceId: "horseman",
        wargearIds: ["trampling-hooves", "scythe"],
        experience: 24,
      }),
    ],
    { factionId: "nachtwraiths", originId: "massacred-hamlet", strongholdId: "old-village-hall" },
  );
}

describe("Nachtwraiths data (v1.20)", () => {
  it("has 12 profiles and the four leaders imposed by the origins", () => {
    expect(faction.fighters).toHaveLength(12);
    expect(faction.origins.map((o) => o.requiredLeaderId)).toEqual([
      "wraith-lord",
      "amethyst-high-mage",
      "executioner",
      "banshee-matriarch",
    ]);
  });

  it("has no name table and no armour (p. 143 to 160)", () => {
    expect(faction.nameTable).toBeNull();
    expect(faction.wargear.filter((w) => w.kind === "armour")).toEqual([]);
  });

  it("gives the casters their lore and signature spells", () => {
    expect(profile("amethyst-high-mage").recruitmentGrants).toMatchObject({
      spells: 2,
      spellLoreId: "lore-of-the-dark-moon",
    });
    expect(profile("banshee-witch").recruitmentGrants).toMatchObject({
      spells: 1,
      spellLoreId: "lore-of-the-pale-moon",
    });
  });

  it("the Scythe has the Sweep trait and the Cursed Crossbow is Rare 0-5", () => {
    expect(index.wargear.get("scythe")?.traits.map((t) => t.key)).toEqual(["sweep", "two-handed"]);
    expect(index.wargear.get("cursed-crossbow")?.rarity).toBe(5);
    expect(data.common.weaponTraits.some((t) => t.key === "sweep")).toBe(true);
  });
});

describe("Nachtwraiths reference warband", () => {
  it("is valid with no message", () => {
    expect(run(massacredHamlet())).toEqual([]);
  });

  it("costs 983 silver: the Trampling Hooves are included in the cost of the Horseman", () => {
    expect(warbandRating(index, massacredHamlet()).cost).toBe(983);
    expect(wargearPrice(index, profile("spectral-horseman"), "trampling-hooves")).toBe(0);
  });

  it("a Horseman without his Trampling Hooves is reported", () => {
    const w = withFighter(massacredHamlet(), "horseman", { wargearIds: ["scythe"] });
    expect(codes(w)).toContain("wargear.fixedMissing");
  });
});

describe("origin profile limits", () => {
  it("Amethyst Scholars can recruit 0-2 Amethyst Mages, Forsaken Convent 0-2 Banshee Witches (p. 144)", () => {
    const origin = (id: string) => faction.origins.find((o) => o.id === id);
    expect(profileLimit(profile("amethyst-mage"), origin("massacred-hamlet"))).toBe(1);
    expect(profileLimit(profile("amethyst-mage"), origin("amethyst-scholars"))).toBe(2);
    expect(profileLimit(profile("banshee-witch"), origin("forsaken-convent"))).toBe(2);
  });
});

describe("readings of the v1.20 text, settled by v1.21", () => {
  it("the Banshee Witch costs 135 and has a Blade value of 4+ (v1.21, A62)", () => {
    expect(profile("banshee-witch").cost).toBe(135);
    expect(profile("banshee-witch").stats.bl).toBe(4);
  });

  it("the Flail and the Cursed Candelabra cost the same in every list (v1.21, A64)", () => {
    expect(wargearPrice(index, profile("wraith"), "flail")).toBe(14);
    expect(wargearPrice(index, profile("grave-wretch"), "flail")).toBe(14);
    expect(wargearPrice(index, profile("wraith-lord"), "cursed-candelabra")).toBe(15);
    expect(wargearPrice(index, profile("grave-wretch"), "cursed-candelabra")).toBe(15);
  });

  it("the Halberd is in the Wraith List (v1.21, A65)", () => {
    expect(wargearPrice(index, profile("wraith"), "halberd")).toBe(34);
    const w = withFighter(massacredHamlet(), "w1", { wargearIds: ["halberd"] });
    expect(codes(w)).not.toContain("wargear.notAllowed");
  });

  it("only the Wraith reaches the Wraith Ranged Weapon List and its Cursed Crossbow (v1.21)", () => {
    expect(profile("wraith").allowedWargearLists).toEqual(["wraith", "wraith-ranged"]);
    const wraith = withFighter(massacredHamlet(), "w1", { wargearIds: ["cursed-crossbow"] });
    expect(codes(wraith)).not.toContain("wargear.notAllowed");
    const lord = withFighter(massacredHamlet(), "lord", { wargearIds: ["cursed-crossbow"] });
    expect(codes(lord)).toContain("wargear.notAllowed");
  });

  it("the Banshee Matriarch and the Banshee Witch have the Banshee keyword (v1.21)", () => {
    expect(profile("banshee-matriarch").keywords).toContain("banshee");
    expect(profile("banshee-witch").keywords).toContain("banshee");
  });

  it("a Grave Wretch can carry the Cursed Candelabra of his own list, a Wraith cannot (A66)", () => {
    const own = withFighter(massacredHamlet(), "g1", { wargearIds: ["dagger", "cursed-candelabra"] });
    expect(codes(own)).not.toContain("henchman.championItem");
    expect(codes(own)).not.toContain("wargear.notAllowed");
    const other = withFighter(massacredHamlet(), "w1", { wargearIds: ["sword", "cursed-candelabra"] });
    expect(codes(other)).toEqual(expect.arrayContaining(["wargear.notAllowed", "henchman.championItem"]));
  });

  it("the Executioner and the Wraith Champion are Wraiths and can pick Nachtwraith skills (v1.21, A61)", () => {
    expect(profile("executioner").keywords).toEqual(["leader", "wraith", "undead", "fly"]);
    expect(profile("wraith-champion").keywords).toEqual(["champion", "wraith", "undead", "fly"]);
    const w = withFighter(massacredHamlet(), "lord", {
      profileId: "executioner",
      wargearIds: ["executioners-axe"],
      skillIds: ["phantom-strike"],
    });
    expect(codes(w)).not.toContain("skill.notEligible");
  });

  it("Spectral Guardian cannot be picked for a Leader (p. 154)", () => {
    const w = withFighter(massacredHamlet(), "lord", { skillIds: ["phantom-strike", "spectral-guardian"] });
    expect(codes(w)).toContain("skill.categoryOnly");
  });
});

describe("Hollow Existence (v1.20, D14)", () => {
  it("the Grave Wretch never gains experience, other Wraiths do", () => {
    expect(gainsNoExperience(index, profile("grave-wretch"))).toBe(true);
    expect(gainsNoExperience(index, profile("wraith"))).toBe(false);
    expect(gainsNoExperience(index, profile("revenant-host"))).toBe(false);
  });

  it("a Grave Wretch with experience is reported", () => {
    const w = withFighter(massacredHamlet(), "g1", { experience: 5 });
    expect(codes(w, "campaign")).toContain("experience.notGained");
  });

  it("a keyword flagged in the common data still removes experience (v1.21 keywords)", () => {
    // Since v1.21 every Nachtwraith fighter is a Wraith: the Banshee keyword tells two profiles apart.
    const clone = cloneData();
    const keyword = clone.common.keywords.find((k) => k.key === "banshee");
    if (keyword === undefined) throw new Error("banshee keyword missing");
    keyword.gainsNoExperience = true;
    const flagged = indexFaction(clone.common, faction);
    expect(gainsNoExperience(flagged, profile("banshee"))).toBe(true);
    expect(gainsNoExperience(flagged, profile("executioner"))).toBe(false);
  });
});
