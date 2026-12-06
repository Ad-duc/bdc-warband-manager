/*
 * File:        src/data/schema.ts
 * Role:        Zod schemas for game data (common.json, <faction>.json) and for
 *              player documents (warband, campaign). Also exports a referential
 *              integrity check shared by the app loader and scripts/check-data.ts.
 * Author:      Adrien Duclaud
 * Created:     2026-10-12
 * License:     MIT (code). Game content belongs to its author, see README.
 */

import { z } from "zod";
import { WARBAND_SCHEMA_VERSION } from "./constants.ts";

/* ------------------------------------------------------------------------- */
/* Primitives                                                                */
/* ------------------------------------------------------------------------- */

/** Stable identifier: English kebab-case, never translated. */
export const IdSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Identifiers must be English kebab-case");
export type Id = z.infer<typeof IdSchema>;

/** Every displayable text carries both languages. */
export const LocalizedTextSchema = z
  .object({
    en: z.string().min(1),
    fr: z.string().min(1),
  })
  .strict();
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

/** Dice or fixed value as printed in the book: "3", "d3", "d3+1", "2d6", "3d6x5". */
export const DiceExprSchema = z.string().regex(/^(\d+|\d*d\d+([+-]\d+)?(x\d+)?)$/, "Invalid dice expression");
export type DiceExpr = z.infer<typeof DiceExprSchema>;

/** Traceability: printed VO page plus the Markdown file and heading. */
export const SourceRefSchema = z
  .object({
    page: z.number().int().positive(),
    md: z.string().min(1),
  })
  .strict();
export type SourceRef = z.infer<typeof SourceRefSchema>;

/** Header block replacing comments in JSON files. */
export const FileHeaderSchema = z
  .object({
    file: z.string(),
    role: z.string(),
    author: z.string(),
    created: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    license: z.string(),
  })
  .strict();

/** Raw changes to the characteristics (eg. -1 Move, -1 Blade meaning 4+ to 3+). */
export const StatDeltaSchema = z
  .object({
    mv: z.number().int(),
    bl: z.number().int(),
    bw: z.number().int(),
    ar: z.number().int(),
    in: z.number().int(),
    wl: z.number().int(),
    lf: z.number().int(),
  })
  .partial()
  .strict();
export type StatDelta = z.infer<typeof StatDeltaSchema>;

export const CategorySchema = z.enum(["leader", "champion", "henchman", "brute", "beast"]);
export type Category = z.infer<typeof CategorySchema>;

export const TraitRefSchema = z
  .object({
    key: IdSchema,
  })
  .strict();

/** Weapon or spell attack profile, values as printed. */
export const AttackProfileSchema = z
  .object({
    /** Inches, or "flame" for the flame template. Absent for melee. */
    range: z.union([z.number().int().positive(), z.literal("flame")]).optional(),
    attacks: z.union([z.number().int().positive(), DiceExprSchema]).optional(),
    /** 0 is printed "-". */
    rend: z.number().int().max(0),
    damage: z.union([z.number().int().positive(), DiceExprSchema]),
    /** null is printed "-". */
    critDamage: z.union([z.number().int().positive(), DiceExprSchema]).nullable().optional(),
    traits: z.array(TraitRefSchema).optional(),
  })
  .strict();
export type AttackProfile = z.infer<typeof AttackProfileSchema>;

/* ------------------------------------------------------------------------- */
/* Common data                                                               */
/* ------------------------------------------------------------------------- */

export const KeywordSchema = z
  .object({
    key: IdSchema,
    name: LocalizedTextSchema,
    /** category = fighter type, fighter = other fighter keyword, item = wargear keyword */
    kind: z.enum(["category", "fighter", "item"]),
    /** Fighters with this keyword never gain experience (Thrall, p. 96). */
    gainsNoExperience: z.boolean().default(false),
  })
  .strict();

export const WeaponTraitSchema = z
  .object({
    key: IdSchema,
    name: LocalizedTextSchema,
    reminder: LocalizedTextSchema,
    fullRuleRef: SourceRefSchema,
  })
  .strict();
export type WeaponTrait = z.infer<typeof WeaponTraitSchema>;

/**
 * Skill table eligibility in disjunctive form.
 * "any": every fighter. "keywords": eligible when the fighter has ALL keywords
 * of at least ONE group. "fighters": explicit list of profile ids.
 */
export const EligibilitySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("any") }).strict(),
  z
    .object({
      kind: z.literal("keywords"),
      anyOf: z.array(z.array(IdSchema).min(1)).min(1),
    })
    .strict(),
  z
    .object({
      kind: z.literal("fighters"),
      fighterIds: z.array(IdSchema).min(1),
    })
    .strict(),
]);
export type Eligibility = z.infer<typeof EligibilitySchema>;

export const SkillSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    /** Extra limit of a single skill (Kingsguard: champions only). Empty: no limit. */
    onlyCategories: z.array(CategorySchema).default([]),
    text: LocalizedTextSchema,
    sourceRef: SourceRefSchema,
  })
  .strict();
export type Skill = z.infer<typeof SkillSchema>;

export const SkillTableSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    eligibility: EligibilitySchema,
    eligibilityLabel: LocalizedTextSchema,
    skills: z.array(SkillSchema).min(1),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type SkillTable = z.infer<typeof SkillTableSchema>;

export const ConditionSchema = z
  .object({
    key: IdSchema,
    name: LocalizedTextSchema,
    reminder: LocalizedTextSchema,
    sourceRef: SourceRefSchema,
  })
  .strict();

const CompositionLimitSchema = z
  .object({
    min: z.number().int().min(0),
    max: z.number().int().min(0).nullable(),
  })
  .strict();

/** Open tables for the unpublished Chapter 5 (campaign). Empty until released. */
const OpenTableSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    die: z.string().nullable(),
    entries: z.array(
      z
        .object({
          roll: z.string(),
          name: LocalizedTextSchema,
          text: LocalizedTextSchema,
        })
        .strict(),
    ),
  })
  .strict();

export const CommonDataSchema = z
  .object({
    _header: FileHeaderSchema,
    schemaVersion: z.literal(1),
    sourceVersion: z.string(),
    recruitment: z
      .object({
        startingSilver: z.number().int().positive(),
        maxFighters: z.number().int().positive(),
        composition: z
          .object({
            leader: CompositionLimitSchema,
            champion: CompositionLimitSchema,
            henchman: CompositionLimitSchema,
            brute: CompositionLimitSchema,
            beast: CompositionLimitSchema,
          })
          .strict(),
        sourceRef: SourceRefSchema,
      })
      .strict(),
    carryingLimit: z
      .object({
        melee: z.number().int().min(0),
        ranged: z.number().int().min(0),
        armour: z.number().int().min(0),
        item: z.number().int().min(0),
        sourceRef: SourceRefSchema,
      })
      .strict(),
    unarmedStrike: z
      .object({
        name: LocalizedTextSchema,
        profile: AttackProfileSchema,
        sourceRef: SourceRefSchema,
      })
      .strict(),
    rosterLimits: z
      .object({
        holdings: z.number().int().min(0),
        blackRotBoxes: z.number().int().min(0),
        sourceRef: SourceRefSchema,
      })
      .strict(),
    keywords: z.array(KeywordSchema).min(1),
    weaponTraits: z.array(WeaponTraitSchema).min(1),
    conditions: z.array(ConditionSchema),
    skillTables: z.array(SkillTableSchema).min(1),
    campaign: z
      .object({
        status: z.enum(["not-published", "published"]),
        note: LocalizedTextSchema,
        /** Stronghold level, income and number of upgrades by battles fought (p. 137). */
        strongholdLevels: z
          .array(
            z
              .object({
                level: z.number().int().min(1),
                fromBattles: z.number().int().min(0),
                income: DiceExprSchema,
                upgrades: z.number().int().min(0),
              })
              .strict(),
          )
          .min(1),
        sourceRef: SourceRefSchema,
        tables: z.array(OpenTableSchema),
      })
      .strict(),
  })
  .strict();
export type CommonData = z.infer<typeof CommonDataSchema>;

/* ------------------------------------------------------------------------- */
/* Faction data                                                              */
/* ------------------------------------------------------------------------- */

export const RuleSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    /** "action" and "bonus-action" mirror the [Action] / [Bonus Action] tags. */
    tag: z.enum(["action", "bonus-action"]).nullable(),
    text: LocalizedTextSchema,
  })
  .strict();
export type Rule = z.infer<typeof RuleSchema>;

export const EquipRestrictionSchema = z
  .object({
    type: z.literal("forbid-trait"),
    kind: z.enum(["melee", "ranged"]),
    trait: IdSchema,
    exceptWargearIds: z.array(IdSchema),
  })
  .strict();

export const WargearSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    kind: z.enum(["melee", "ranged", "armour", "item"]),
    /** Reference price (the one printed in the profile tables). */
    cost: z.number().int().min(0),
    /** false for natural weapons granted by a scroll (eg. Vicious Bite). */
    purchasable: z.boolean(),
    profile: AttackProfileSchema.nullable(),
    traits: z.array(TraitRefSchema),
    armourValue: z.number().int().min(2).max(6).nullable(),
    /** Improves the Armour value of the bearer by this amount, to 2+ at best (eg. Shield: 1). */
    armourImprovement: z.number().int().min(0),
    itemKeywords: z.array(IdSchema),
    /** Rare 0-x: max number of fighters of the WARBAND equipped with it (p. 28). */
    rarity: z.number().int().positive().nullable(),
    requires: z
      .object({ anyOfWargearIds: z.array(IdSchema).min(1) })
      .strict()
      .nullable(),
    restrictions: z.array(EquipRestrictionSchema),
    /** Extra attack granted by an item (eg. Loyal Companion, Bomb-bolt). */
    grantsAttack: AttackProfileSchema.nullable(),
    /** Changes to the bearer's characteristics (eg. Heavy Plating: Move -1). */
    statModifiers: StatDeltaSchema.default({}),
    /** Improvements to other weapons of the bearer (eg. Wheel-Spikes: Rend of Crushing Bulk). */
    weaponImprovements: z
      .array(
        z
          .object({
            wargearIds: z.array(IdSchema).min(1),
            /** "Improve the Rend value by 1": -1 becomes -2. */
            rend: z.number().int().positive(),
          })
          .strict(),
      )
      .default([]),
    text: LocalizedTextSchema.nullable(),
    designerNote: LocalizedTextSchema.nullable(),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type Wargear = z.infer<typeof WargearSchema>;

export const ArmouryListSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    entries: z
      .array(
        z
          .object({
            wargearId: IdSchema,
            /** Price in this list. Must equal the reference price unless noted. */
            cost: z.number().int().min(0),
          })
          .strict(),
      )
      .min(1),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type ArmouryList = z.infer<typeof ArmouryListSchema>;

/**
 * Characteristics. Mv in inches, or a dice expression rolled for each move
 * (Rolling-Contraption: "2d6"); Bl, Bw, Ar are target numbers (3 = "3+"); null = "-".
 */
export const StatsSchema = z
  .object({
    mv: z.union([z.number().int().min(0), DiceExprSchema]),
    bl: z.number().int().min(2).max(6).nullable(),
    bw: z.number().int().min(2).max(6).nullable(),
    ar: z.number().int().min(2).max(6).nullable(),
    in: z.number().int().min(0),
    wl: z.number().int().min(0),
    lf: z.number().int().min(1),
  })
  .strict();
export type Stats = z.infer<typeof StatsSchema>;
export { STAT_KEYS, type StatKey } from "./constants.ts";

/** Option bought when the fighter is recruited (Misbegotten bloodline mutations). */
export const FighterOptionSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    cost: z.number().int().min(0),
    /** Characteristics replaced by the option (Wulfen Legs: Move 7). */
    statSet: z
      .object({ mv: z.number().int().min(0), lf: z.number().int().min(1) })
      .partial()
      .strict()
      .default({}),
    /** Keywords gained (Bat Wings: Fly). */
    addKeywords: z.array(IdSchema).default([]),
    text: LocalizedTextSchema,
  })
  .strict();
export type FighterOption = z.infer<typeof FighterOptionSchema>;

export const FighterProfileSchema = z
  .object({
    id: IdSchema,
    /** Fighter names stay in English in both languages. */
    name: LocalizedTextSchema,
    category: CategorySchema,
    keywords: z.array(IdSchema).min(1),
    cost: z.number().int().min(0),
    /** 1 for "0-1", null when unrestricted. */
    limit: z.number().int().positive().nullable(),
    stats: StatsSchema,
    allowedWargearLists: z.array(IdSchema),
    fixedWargearIds: z.array(IdSchema),
    startingExperience: z
      .object({
        base: z.number().int().min(0),
        dice: z.enum(["d3", "d6"]).nullable(),
      })
      .strict(),
    knownSpellLoreIds: z.array(IdSchema),
    recruitmentGrants: z
      .object({
        /** Skills to pick, on top of fixedSkillIds. */
        skills: z.number().int().min(0),
        fixedSkillIds: z.array(IdSchema),
        /** Signature spells to pick from spellLoreId. */
        spells: z.number().int().min(0),
        spellLoreId: IdSchema.nullable(),
      })
      .strict(),
    specialRules: z.array(RuleSchema),
    /** Options picked at recruitment, at most `max` of them. */
    options: z
      .object({ max: z.number().int().positive(), choices: z.array(FighterOptionSchema).min(1) })
      .strict()
      .nullable()
      .default(null),
    /**
     * Alternate form of another profile (Lycanfell Beast of the Lycanfell Noble):
     * never recruited, printed after the fighter it belongs to.
     */
    formOf: IdSchema.nullable().default(null),
    wargearText: LocalizedTextSchema,
    quote: LocalizedTextSchema.nullable(),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type FighterProfile = z.infer<typeof FighterProfileSchema>;

export const StrongholdSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    flavour: LocalizedTextSchema,
    /** Special rules; the income depends on the stronghold level (common.json, campaign.strongholdLevels). */
    rules: z.array(RuleSchema),
    /** Counters noted on the roster (eg. bottles of vintage wine). */
    trackers: z.array(
      z
        .object({
          id: IdSchema,
          name: LocalizedTextSchema,
          initial: DiceExprSchema,
        })
        .strict(),
    ),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type Stronghold = z.infer<typeof StrongholdSchema>;

/** Stronghold upgrade of a faction: 1 picked at stronghold level 2, 1 more at level 3 (p. 137). */
export const StrongholdUpgradeSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    flavour: LocalizedTextSchema,
    rules: z.array(RuleSchema).min(1),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type StrongholdUpgrade = z.infer<typeof StrongholdUpgradeSchema>;

export const OriginSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    flavour: LocalizedTextSchema,
    /** null when the origin does not impose the leader (allowed by p. 47). */
    requiredLeaderId: IdSchema.nullable(),
    strongholdId: IdSchema.nullable(),
    specialRules: z.array(RuleSchema),
    /** Profile limits replaced by the origin (eg. "0-2 Rolling Contraptions"); null: any number. */
    profileLimits: z
      .array(
        z
          .object({
            fighterId: IdSchema,
            limit: z.number().int().positive().nullable(),
          })
          .strict(),
      )
      .default([]),
    /** Profiles that do not count towards their category limit (Dire Wolves, The Hunt Descends). */
    uncappedFighterIds: z.array(IdSchema).default([]),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type Origin = z.infer<typeof OriginSchema>;

export const SpellSchema = z
  .object({
    id: IdSchema,
    roll: z.number().int().positive(),
    name: LocalizedTextSchema,
    spellType: z.enum(["attack", "enchant", "cantrip", "hex", "healing", "aura", "summon"]),
    castingValue: z.number().int().positive(),
    criticalCastValue: z.number().int().positive(),
    text: LocalizedTextSchema,
    criticalText: LocalizedTextSchema,
    attack: AttackProfileSchema.nullable(),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type Spell = z.infer<typeof SpellSchema>;

export const SpellLoreSchema = z
  .object({
    id: IdSchema,
    name: LocalizedTextSchema,
    die: z.literal("d6"),
    spells: z.array(SpellSchema).min(1),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type SpellLore = z.infer<typeof SpellLoreSchema>;

/** D66 table of names, keys "11" to "66". Names are not translated. */
export const NameTableSchema = z
  .object({
    die: z.literal("d66"),
    entries: z.record(z.string().regex(/^[1-6][1-6]$/), z.string().min(1)),
    sourceRef: SourceRefSchema,
  })
  .strict();

export const FactionDataSchema = z
  .object({
    _header: FileHeaderSchema,
    schemaVersion: z.literal(1),
    id: IdSchema,
    name: LocalizedTextSchema,
    description: LocalizedTextSchema,
    armouryName: LocalizedTextSchema,
    origins: z.array(OriginSchema).min(1),
    strongholds: z.array(StrongholdSchema),
    strongholdUpgrades: z.array(StrongholdUpgradeSchema),
    /** Book D66 name table, null when the faction has none (Nachtwraiths, v1.20). */
    nameTable: NameTableSchema.nullable(),
    /** Book D66 table of female names, when the faction has one (Guild Mercenaries since v1.11). */
    femaleNameTable: NameTableSchema.nullable().default(null),
    /** Book D66 table of surnames, when the faction has one (Guild Mercenaries since v1.11). */
    surnameTable: NameTableSchema.nullable().default(null),
    /** Optional D66 epithets for renowned fighters (Blighted Cloister), translated. */
    epithetTable: z
      .object({
        die: z.literal("d66"),
        entries: z.record(z.string().regex(/^[1-6][1-6]$/), LocalizedTextSchema),
        sourceRef: SourceRefSchema,
      })
      .strict()
      .nullable()
      .default(null),
    fighters: z.array(FighterProfileSchema).min(1),
    wargear: z.array(WargearSchema).min(1),
    armouryLists: z.array(ArmouryListSchema).min(1),
    skillTables: z.array(SkillTableSchema),
    spellLores: z.array(SpellLoreSchema),
    assets: z
      .object({
        shield: z.string().min(1),
        /** null: the style guide is grayscale only, see RULES_ASSUMPTIONS.md. */
        accentColor: z
          .string()
          .regex(/^#[0-9A-F]{6}$/)
          .nullable(),
      })
      .strict(),
    sourceRef: SourceRefSchema,
  })
  .strict();
export type FactionData = z.infer<typeof FactionDataSchema>;

/* ------------------------------------------------------------------------- */
/* Player documents                                                          */
/* ------------------------------------------------------------------------- */

export { WARBAND_SCHEMA_VERSION } from "./constants.ts";

export const ExperienceRollSchema = z
  .object({
    base: z.number().int().min(0),
    dice: z.enum(["d3", "d6"]).nullable(),
    /** Raw die results, empty when there is no die. */
    results: z.array(z.number().int().min(1).max(6)),
    total: z.number().int().min(0),
    mode: z.enum(["rolled", "manual"]),
  })
  .strict();

export const InjurySchema = z
  .object({
    id: z.string().min(1),
    /** Free text until Chapter 5 publishes the lasting injury table. */
    text: z.string(),
    tableEntryId: z.string().nullable(),
    statModifiers: StatDeltaSchema,
  })
  .strict();

export const FighterHistoryEntrySchema = z
  .object({
    date: z.iso.datetime(),
    battleId: z.string().nullable(),
    text: z.string(),
  })
  .strict();

export const WarbandFighterSchema = z
  .object({
    instanceId: z.string().min(1),
    profileId: IdSchema,
    customName: z.string(),
    wargearIds: z.array(IdSchema),
    skillIds: z.array(IdSchema),
    spellIds: z.array(IdSchema),
    /** Options of the profile bought at recruitment (Misbegotten mutations). */
    optionIds: z.array(IdSchema).default([]),
    experience: z.number().int().min(0),
    startingExperienceRoll: ExperienceRollSchema.nullable(),
    /** Silver actually paid when it differs from the profile (eg. Eager to Prove: 0). */
    recruitCostPaid: z.number().int().min(0).nullable(),
    injuries: z.array(InjurySchema),
    blackRot: z.number().int().min(0).max(3),
    /** Advancement deltas, kept apart from injury deltas for traceability. */
    statModifiers: StatDeltaSchema,
    status: z.enum(["active", "dead", "retired"]),
    /** Champion promoted to lead the warband after the leader's death (campaign). */
    promotedToLeader: z.boolean(),
    history: z.array(FighterHistoryEntrySchema),
  })
  .strict();
export type WarbandFighter = z.infer<typeof WarbandFighterSchema>;

export const BattleLogEntrySchema = z
  .object({
    id: z.string().min(1),
    date: z.iso.datetime(),
    scenario: z.string(),
    opponent: z.string(),
    result: z.enum(["victory", "defeat", "draw"]),
    notes: z.string(),
    deltas: z
      .object({
        experience: z.record(z.string(), z.number().int()),
        silver: z.number().int(),
        leechJars: z.number().int(),
        fightersLost: z.array(z.string()),
        holdingsRansacked: z.number().int().min(0),
      })
      .strict(),
  })
  .strict();
export type BattleLogEntry = z.infer<typeof BattleLogEntrySchema>;

export const WarbandSchema = z
  .object({
    schemaVersion: z.literal(WARBAND_SCHEMA_VERSION),
    id: z.string().min(1),
    name: z.string(),
    factionId: IdSchema,
    /** null while the origin is not chosen yet (wizard step 2). */
    originId: IdSchema.nullable(),
    creationLanguage: z.enum(["en", "fr"]),
    mode: z.enum(["recruitment", "campaign"]),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    stash: z
      .object({
        silver: z.number().int().min(0),
        leechJars: z.number().int().min(0),
        items: z.array(
          z
            .object({
              wargearId: IdSchema.nullable(),
              label: z.string(),
              quantity: z.number().int().positive(),
            })
            .strict(),
        ),
      })
      .strict(),
    strongholdId: IdSchema.nullable(),
    strongholdTrackers: z.record(IdSchema, z.number().int().min(0)),
    holdings: z
      .array(
        z
          .object({
            holdingId: IdSchema.nullable(),
            label: z.string(),
            notes: z.string(),
          })
          .strict(),
      )
      .max(5),
    counters: z
      .object({
        battlesFought: z.number().int().min(0),
        victories: z.number().int().min(0),
        holdingsRansacked: z.number().int().min(0),
        fightersLost: z.number().int().min(0),
      })
      .strict(),
    notes: z.string(),
    /** Includes dead and retired fighters for history; the engine caps active ones at 15. */
    fighters: z.array(WarbandFighterSchema).max(100),
    battleLog: z.array(BattleLogEntrySchema),
  })
  .strict();
export type Warband = z.infer<typeof WarbandSchema>;

/**
 * Group campaign: the warbands of a gaming group and the battles they fought.
 * A participant is a warband saved in this app (warbandId) or a guest warband
 * kept by another player (name, faction and rating typed in). Chapter 5
 * "Campaigns" of the rules is not published yet: no campaign rule is applied,
 * the document only records who fought whom, the scenario and the result.
 */
export const CampaignParticipantSchema = z
  .object({
    id: z.string().min(1),
    warbandId: z.string().min(1).nullable(),
    name: z.string(),
    factionId: IdSchema.nullable(),
    /** Warband rating of a guest warband; a local warband uses its live rating. */
    rating: z.number().int().min(0).nullable(),
  })
  .strict();
export type CampaignParticipant = z.infer<typeof CampaignParticipantSchema>;

export const CampaignBattleSchema = z
  .object({
    id: z.string().min(1),
    date: z.iso.datetime(),
    /**
     * Scenario number of the book and twist roll, null when not recorded. The
     * number has no upper bound: the playtest adds scenarios (9 in v1.20).
     */
    scenario: z.number().int().min(1).nullable(),
    twist: z.number().int().min(1).max(6).nullable(),
    participantIds: z.tuple([z.string().min(1), z.string().min(1)]),
    underdogId: z.string().min(1).nullable(),
    /** null for a draw. */
    winnerId: z.string().min(1).nullable(),
    notes: z.string(),
  })
  .strict();
export type CampaignBattle = z.infer<typeof CampaignBattleSchema>;

export const CampaignSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().min(1),
    name: z.string(),
    participants: z.array(CampaignParticipantSchema),
    battles: z.array(CampaignBattleSchema),
    notes: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict();
export type Campaign = z.infer<typeof CampaignSchema>;

/* ------------------------------------------------------------------------- */
/* Referential integrity                                                     */
/* ------------------------------------------------------------------------- */

/**
 * Checks every cross reference of a faction file against itself and common.json.
 * Returns human readable problems; an empty array means the file is consistent.
 */
export function checkFactionIntegrity(faction: FactionData, common: CommonData): string[] {
  const problems: string[] = [];
  const dup = (label: string, ids: string[]): void => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) problems.push(`Duplicate ${label} id "${id}"`);
      seen.add(id);
    }
  };

  const keywordKeys = new Set(common.keywords.map((k) => k.key));
  const traitKeys = new Set(common.weaponTraits.map((t) => t.key));
  const fighterIds = new Set(faction.fighters.map((f) => f.id));
  const wargearById = new Map(faction.wargear.map((w) => [w.id, w]));
  const listIds = new Set(faction.armouryLists.map((l) => l.id));
  const strongholdIds = new Set(faction.strongholds.map((s) => s.id));
  const loreIds = new Set(faction.spellLores.map((l) => l.id));
  const allTables = [...common.skillTables, ...faction.skillTables];
  const skillIds = allTables.flatMap((t) => t.skills.map((s) => s.id));

  dup(
    "fighter",
    faction.fighters.map((f) => f.id),
  );
  dup(
    "wargear",
    faction.wargear.map((w) => w.id),
  );
  dup(
    "armoury list",
    faction.armouryLists.map((l) => l.id),
  );
  dup(
    "origin",
    faction.origins.map((o) => o.id),
  );
  dup(
    "stronghold",
    faction.strongholds.map((s) => s.id),
  );
  dup(
    "stronghold upgrade",
    faction.strongholdUpgrades.map((u) => u.id),
  );
  dup(
    "skill table",
    allTables.map((t) => t.id),
  );
  dup("skill", skillIds);
  dup(
    "spell",
    faction.spellLores.flatMap((l) => l.spells.map((s) => s.id)),
  );
  const skillIdSet = new Set(skillIds);

  const checkTraits = (owner: string, traits: { key: string }[] | undefined): void => {
    for (const t of traits ?? []) {
      if (!traitKeys.has(t.key)) problems.push(`${owner}: unknown weapon trait "${t.key}"`);
    }
  };

  for (const o of faction.origins) {
    if (o.requiredLeaderId !== null) {
      const leader = faction.fighters.find((f) => f.id === o.requiredLeaderId);
      if (!leader) problems.push(`Origin ${o.id}: unknown leader "${o.requiredLeaderId}"`);
      else if (leader.category !== "leader")
        problems.push(`Origin ${o.id}: "${o.requiredLeaderId}" is not a leader`);
    }
    if (o.strongholdId !== null && !strongholdIds.has(o.strongholdId))
      problems.push(`Origin ${o.id}: unknown stronghold "${o.strongholdId}"`);
    for (const l of o.profileLimits)
      if (!fighterIds.has(l.fighterId)) problems.push(`Origin ${o.id}: unknown fighter "${l.fighterId}"`);
    for (const id of o.uncappedFighterIds)
      if (!fighterIds.has(id)) problems.push(`Origin ${o.id}: unknown fighter "${id}"`);
  }

  for (const f of faction.fighters) {
    if (!f.keywords.includes(f.category))
      problems.push(`Fighter ${f.id}: keywords must include its category "${f.category}"`);
    for (const k of f.keywords)
      if (!keywordKeys.has(k)) problems.push(`Fighter ${f.id}: unknown keyword "${k}"`);
    for (const l of f.allowedWargearLists)
      if (!listIds.has(l)) problems.push(`Fighter ${f.id}: unknown armoury list "${l}"`);
    for (const w of f.fixedWargearIds)
      if (!wargearById.has(w)) problems.push(`Fighter ${f.id}: unknown fixed wargear "${w}"`);
    for (const s of f.recruitmentGrants.fixedSkillIds)
      if (!skillIdSet.has(s)) problems.push(`Fighter ${f.id}: unknown fixed skill "${s}"`);
    for (const l of f.knownSpellLoreIds)
      if (!loreIds.has(l)) problems.push(`Fighter ${f.id}: unknown spell lore "${l}"`);
    if (f.formOf !== null && !fighterIds.has(f.formOf))
      problems.push(`Fighter ${f.id}: unknown base profile "${f.formOf}"`);
    for (const o of f.options?.choices ?? [])
      for (const k of o.addKeywords)
        if (!keywordKeys.has(k)) problems.push(`Fighter ${f.id}: option ${o.id} has unknown keyword "${k}"`);
    const g = f.recruitmentGrants;
    if (g.spells > 0 && (g.spellLoreId === null || !f.knownSpellLoreIds.includes(g.spellLoreId)))
      problems.push(`Fighter ${f.id}: signature spells must come from a known lore`);
  }

  for (const w of faction.wargear) {
    checkTraits(`Wargear ${w.id}`, w.traits);
    checkTraits(`Wargear ${w.id} (granted attack)`, w.grantsAttack?.traits);
    for (const k of w.itemKeywords)
      if (!keywordKeys.has(k)) problems.push(`Wargear ${w.id}: unknown item keyword "${k}"`);
    const isWeapon = w.kind === "melee" || w.kind === "ranged";
    if (isWeapon && w.profile === null) problems.push(`Wargear ${w.id}: weapons need a profile`);
    if (!isWeapon && w.profile !== null) problems.push(`Wargear ${w.id}: only weapons have a profile`);
    if (w.kind === "ranged" && w.profile?.range === undefined)
      problems.push(`Wargear ${w.id}: ranged weapons need a range`);
    if (w.kind === "melee" && w.profile?.range !== undefined)
      problems.push(`Wargear ${w.id}: melee weapons have no range`);
    if (w.kind === "armour" && w.armourValue === null)
      problems.push(`Wargear ${w.id}: armour needs an armour value`);
    const hasRareTrait = w.traits.some((t) => t.key === "rare");
    if (isWeapon && hasRareTrait !== (w.rarity !== null))
      problems.push(`Wargear ${w.id}: Rare trait and rarity value disagree`);
    for (const i of w.weaponImprovements)
      for (const id of i.wargearIds)
        if (!wargearById.has(id)) problems.push(`Wargear ${w.id}: unknown improved weapon "${id}"`);
    for (const r of w.requires?.anyOfWargearIds ?? [])
      if (!wargearById.has(r)) problems.push(`Wargear ${w.id}: unknown required wargear "${r}"`);
    for (const r of w.restrictions) {
      if (!traitKeys.has(r.trait)) problems.push(`Wargear ${w.id}: unknown restricted trait "${r.trait}"`);
      for (const e of r.exceptWargearIds)
        if (!wargearById.has(e)) problems.push(`Wargear ${w.id}: unknown exception "${e}"`);
    }
  }

  for (const l of faction.armouryLists) {
    dup(
      `entry of list ${l.id}`,
      l.entries.map((e) => e.wargearId),
    );
    for (const e of l.entries) {
      const w = wargearById.get(e.wargearId);
      if (!w) problems.push(`List ${l.id}: unknown wargear "${e.wargearId}"`);
      else if (!w.purchasable) problems.push(`List ${l.id}: "${w.id}" is not purchasable`);
    }
  }

  for (const t of allTables) {
    if (t.eligibility.kind === "keywords")
      for (const group of t.eligibility.anyOf)
        for (const k of group)
          if (!keywordKeys.has(k)) problems.push(`Skill table ${t.id}: unknown keyword "${k}"`);
    if (t.eligibility.kind === "fighters")
      for (const id of t.eligibility.fighterIds)
        if (!fighterIds.has(id)) problems.push(`Skill table ${t.id}: unknown fighter "${id}"`);
  }

  for (const lore of faction.spellLores) {
    const rolls = lore.spells.map((s) => s.roll).sort((a, b) => a - b);
    const expected = Array.from({ length: 6 }, (_, i) => i + 1);
    if (rolls.join(",") !== expected.join(","))
      problems.push(`Spell lore ${lore.id}: rolls must be exactly 1 to 6`);
    for (const s of lore.spells) checkTraits(`Spell ${s.id}`, s.attack?.traits);
  }

  for (const [label, table] of [
    ["Name table", faction.nameTable],
    ["Female name table", faction.femaleNameTable],
    ["Surname table", faction.surnameTable],
  ] as const) {
    const count = Object.keys(table?.entries ?? {}).length;
    if (table !== null && count !== 36) problems.push(`${label}: expected 36 entries, found ${count}`);
  }
  const epithets = Object.keys(faction.epithetTable?.entries ?? {}).length;
  if (faction.epithetTable !== null && epithets !== 36)
    problems.push(`Epithet table: expected 36 entries, found ${epithets}`);

  return problems;
}
