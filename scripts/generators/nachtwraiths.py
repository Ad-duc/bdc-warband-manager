"""
File:     scripts/generators/nachtwraiths.py
Role:     Builds the Nachtwraiths faction data from 13_nachtwraiths.md (French
          texts extracted and cleaned) and the English playtest v1.20 texts
          typed below (typos fixed, see RULES_ASSUMPTIONS.md D03). The page
          numbers typed here are the printed pages of v1.20: the faction did
          not exist before.
Author:   Adrien Duclaud
Created:  2026-12-06
License:  MIT
"""

from common import HOLLOW_EN, Source, T, clean, gear, melee, profile_sentence, rule, tr, upgrades

FILE = "13_nachtwraiths.md"


def build(md_path):
    """Returns the faction data built from the translation file."""
    src = Source(md_path, FILE, shift=0)
    md = src.md

    # ----------------------------------------------------------------------------
    # Faction
    # ----------------------------------------------------------------------------
    intro = [clean(l[2:]) for l in md[2:8] if l.startswith("> ") and l[2:].strip()]
    data = {
        "_header": {
            "file": "src/data/nachtwraiths.json",
            "role": "Nachtwraiths faction data: origins, strongholds, stronghold upgrades, fighters, Spectral Armoury, skills, spell lores",
            "author": "Adrien Duclaud",
            "created": "2026-12-06",
            "license": "MIT for the file structure. Game content belongs to Sam Pearson (Black Death City).",
        },
        "schemaVersion": 1,
        "id": "nachtwraiths",
        "name": T("Nachtwraiths", "Spectres de la Nuit"),
        "description": T(
            "The Black Rot unleashed a wave of death upon the City on a scale never before seen. Corpses were left "
            "piled in the streets to fester, and without the proper burial rites, some of these anguished souls "
            "lingered, tethered to the City by the suffering of their final moments.\n"
            "In the days since the City's fall, its surviving inhabitants have learned to tread with care on nights "
            "when the moon shines clearly, for bands of restless spectres now prowl the streets, seeking vengeance and "
            "blood.\n"
            "Nachtwraiths, as they are named, can take many forms, from the spirits of massacred villagers and "
            "executed prisoners to the souls of scholars who have delved too far into forbidden magics. These phantoms "
            "are bound to the City. Unable to find peace and slumber, they gather into bands to torment the living.",
            "\n".join(intro),
        ),
        "armouryName": T("Spectral Armoury", "Armurerie spectrale"),
        "sourceRef": src.ref(143, "Spectres de la Nuit"),
        "assets": {"shield": "bouclier_nachtwraiths.webp", "accentColor": None},
    }

    # ----------------------------------------------------------------------------
    # Origins
    # ----------------------------------------------------------------------------
    ORIGINS = [
        ("massacred-hamlet", "Massacred Hamlet", "Hameau massacré", "wraith-lord", "old-village-hall",
         "A single case of infection was enough to condemn the inhabitants of this hamlet on the City's outskirts to "
         "death. Now its dead rise again, compelled by the injustice of their deaths to exact revenge upon the "
         "denizens of the City.", []),
        ("amethyst-scholars", "Amethyst Scholars", "Érudits d'améthyste", "amethyst-high-mage", "astronomers-tower",
         "Exiled from the Collegiate of Sorcerers for dabbling in the Necromantic arts. This sect of wizards sought "
         "to escape the Black Rot by transforming themselves into immortal wraiths.",
         [{"fighterId": "amethyst-mage", "limit": 2}]),
        ("condemned-souls", "Condemned Souls", "Âmes condamnées", "executioner", "abandoned-gaol",
         "Bound to the spirit of the Executioner who took their mortal lives, this band of spectres has risen again. "
         "They follow their former executioner in a procession of death, seeking to claim the souls of the living "
         "and bind them to their ranks.", []),
        ("forsaken-convent", "Forsaken Convent", "Couvent abandonné", "banshee-matriarch", "house-of-mercy",
         "The sisters of this convent had devoted their lives to tending the sick and comforting the dying. Denied "
         "medicine and provisions, they and their patients were left to starve and perish. The grief and anger born "
         "of this final tragedy has transformed them into banshees, cursed souls whose spiteful cries ring out into "
         "the night.", [{"fighterId": "banshee-witch", "limit": 2}]),
    ]
    data["origins"] = [
        {
            "id": oid,
            "name": T(en, fr),
            "flavour": T(flavour, src.quote_of(src.section(fr))),
            "requiredLeaderId": leader,
            "strongholdId": stronghold,
            "specialRules": [],
            "profileLimits": limits,
            "uncappedFighterIds": [],
            "sourceRef": src.ref(144, fr),
        }
        for oid, en, fr, leader, stronghold, flavour, limits in ORIGINS
    ]

    # ----------------------------------------------------------------------------
    # Strongholds
    # ----------------------------------------------------------------------------
    STRONGHOLDS = [
        ("old-village-hall", "Old Village Hall", "Vieille salle communale",
         "On nights when the pale moon wanes, the glow of firelight pours from the windows of the old village hall, "
         "beckoning spirits from beyond the veil of death and drawing them into the realm of the living once more.",
         # The book names a "Shade", a profile that does not exist (RULES_ASSUMPTIONS.md, A63).
         [("place-of-gathering", "Place of Gathering", "Lieu de rassemblement",
           "In step 6 of the aftermath sequence, roll 2 dice. If either result is a 6 you can recruit a Shade to your "
           "warband for 0 silver. If both results are a 6, you can recruit a Wraith to your warband for 0 silver."),
          ("horde-of-wraiths", "Horde of Wraiths", "Horde de spectres",
           "When determining if your warband must make a flee test, you can ignore up to 3 Grave Wretches that are "
           "bloodied or taken down.")]),
        ("astronomers-tower", "Astronomer's Tower", "Tour de l'astronome",
         "As they did in life, the spectral denizens of this tower continue to study the night sky, seeking to "
         "understand how the moon governs the tides of necromantic magic.",
         [("scry-the-firmament", "Scry the Firmament", "Scruter le firmament",
           "At the start of each battle, roll 4 dice. If you roll a double, a triple, a pair of doubles or a "
           "quadruple, resolve the following special rule:\n"
           "- [Double] Clear Moon: You can ignore the first miscast by a friendly Wizard this battle.\n"
           "- [Triple] Veiled Moon: In step 3 of the aftermath sequence, each friendly Wizard earns 10 bonus "
           "experience for each spell they critically cast this battle.\n"
           "- [Pair of Doubles] Blood Moon: Increase the Willpower value of each friendly Wizard by 1 for the rest of "
           "the campaign.\n"
           "- [Quadruple] Lunar Eclipse: Each friendly Wizard immediately learns a new signature spell.")]),
        ("abandoned-gaol", "Abandoned Gaol", "Geôle abandonnée",
         "Scratched upon the stone walls of this old gaol are the names of every soul who has wronged the spirits "
         "that dwell within. Each name marks a sentence awaiting the judgement of the Executioner's axe.",
         [("death-sentence", "Death Sentence", "Sentence de mort",
           "In step 6 of the aftermath sequence, if you lost the battle, you can sentence 1 fighter in the enemy "
           "warband. Record their name on your warband roster, you can have any number of sentenced enemy fighters "
           "recorded on your warband roster.\n"
           "Add 1 to hit rolls for melee attacks made by friendly fighters that target a sentenced enemy fighter. "
           "When a sentenced enemy fighter is taken down, they are no longer sentenced. Remove their record from your "
           "warband roster.")]),
        # The flavour text printed for the House of Mercy is the one of the Ancient Barrows of the Death Covens.
        ("house-of-mercy", "House of Mercy", "Maison de la miséricorde",
         "Set beneath the eastern hills on the City's outskirts, these ancient barrows have long stood silent. Now, "
         "rumours spread of the restless dead and an undead lord gathering his forgotten host, preparing to march upon "
         "the City once more.",
         [("wailing-lamentations", "Wailing Lamentations", "Lamentations plaintives",
           "Each time a fighter in this warband is killed, every Banshee in this warband earns 10 additional bonus "
           "experience in step 3 of the aftermath sequence.")]),
    ]
    data["strongholds"] = [
        {
            "id": sid,
            "name": T(en, fr),
            "flavour": T(flavour, src.quote_of(src.section(fr))),
            "rules": [rule(rid, ren, rfr, rtext, src.bold_rule(fr, rfr)) for rid, ren, rfr, rtext in rules],
            "trackers": [],
            "sourceRef": src.ref(145, fr),
        }
        for sid, en, fr, flavour, rules in STRONGHOLDS
    ]

    # ----------------------------------------------------------------------------
    # Stronghold upgrades (no name table in the book)
    # ----------------------------------------------------------------------------
    data["strongholdUpgrades"] = upgrades(src, [
        ("oubliette", "Oubliette", "Oubliette",
         "Something dwells within the darkness of the oubliette below your stronghold. It begs for release so it can "
         "torment the living. Will you grant it this mercy?",
         [("the-oubliettes-prisoner", "The Oubliette's Prisoner", "Le prisonnier de l'oubliette",
           "In step 6 of the aftermath sequence, if your warband has fewer than 2 Brutes, roll a dice and add the "
           "result to an ongoing tally recorded on your warband roster. When the tally reaches 10 or more, the "
           "Oubliette's Prisoner clambers free, and you can recruit a Revenant Host to your warband for 0 silver. "
           "Once the prisoner clambers free, stop recording the tally.")]),
        ("chandlery", "Chandlery", "Ciergerie",
         "The spirit of an old candlemaker works tirelessly, fashioning candles imbued with necromantic energy that "
         "wraiths can draw upon in battle.",
         [("the-candlemakers-work", "The Candlemaker's Work", "L'ouvrage du cirier",
           "In step 6 of the aftermath sequence, you receive 1 Mortuary Candle (see below). Leaders and Champions can "
           "be equipped with it. It is a consumable item (see pg xx)."),
          ("mortuary-candle", "Mortuary Candle", "Cierge mortuaire",
           "Item, Consumable. Once per battle, you can re-roll an attack roll made for this fighter. This item "
           "cannot be sold.")]),
        ("warden-chambers", "Warden Chambers", "Chambres des gardiens",
         "You seek out the skeletal remains of your Grave Wretches to house them within your stronghold and "
         "strengthen their necromantic bindings.",
         [("wardens", "Wardens", "Gardiens",
           "In step 6 of the aftermath sequence, you can pick 1 friendly Grave Wretch to become a warden. Your "
           "warband can have up to 3 wardens at any time. Wardens have the following profile: Move 5\", Blade 4+, "
           "Bow 6+, Armour 5+, Initiative 3, Willpower 3, Life 4.")]),
        ("ferryman", "Ferryman", "Passeur",
         "On moonlit nights, a phantom ferryman plies the City's canals, carrying any soul willing to pay his toll.",
         [("waterway-passage", "Waterway Passage", "Passage par les canaux",
           "Each aftermath sequence, you gain 1 exploration re-roll.")]),
        ("amethyst-lodestone", "Amethyst Lodestone", "Pierre d'ancrage d'améthyste",
         "Set upon the steeple of your stronghold, this rock of dark crystal acts as a powerful tether to banished "
         "souls.",
         [("anchored-spirit", "Anchored Spirit", "Esprit ancré",
           "In step 2 of the aftermath sequence you can re-roll 1 injury roll made for a friendly fighter.")]),
        ("disenchantment-hall", "Disenchantment Hall", "Salle de désenchantement",
         "Your wretches are put to work, dismantling the trinkets of the living to fashion something of use.",
         [("arcane-extraction", "Arcane Extraction", "Extraction arcanique",
           "Keep a tally on your warband roster of how many Curiosities you sell. In step 6 of the aftermath "
           "sequence, if the tally is 5 or more, you can pick 1 of the following items, then reset the tally to 0:\n"
           "- 3 Vials of Poison (pg xx)\n"
           "- Book of Funeral Rites (pg xx)\n"
           "- Writ of Sorcery (pg xx)\n"
           "- Ivory Memento Mori (pg xx)")]),
    ], 146)
    for upgrade in data["strongholdUpgrades"]:
        if upgrade["id"] == "warden-chambers":
            upgrade["rules"][0]["text"]["fr"] += " " + profile_sentence(src, "Chambres des gardiens")
    data["nameTable"] = None

    # ----------------------------------------------------------------------------
    # Wargear
    # ----------------------------------------------------------------------------
    MEL = "Armurerie spectrale - Armes de corps à corps"
    RNG = "Armurerie spectrale - Armes à distance"
    NOTE_ENS = T("You can use any weapon to represent the Ensorcelled Weapon.",
                 "Vous pouvez utiliser n'importe quelle arme pour représenter l'Arme ensorcelée.")


    def m(*args, **kw):
        return melee(src, *args, 149, MEL, **kw)


    wargear = [
        m("arcane-staff", "Arcane Staff", "Bâton arcanique", 10, 2, 0, 1, "d3", ["arcane", "off-hand"]),
        m("axe", "Axe", "Hache", 16, 3, -1, 1, "d3", ["off-hand"]),
        m("club-mace-hammer", "Club/Mace/Hammer", "Gourdin/Masse/Marteau", 14, 3, 0, 1, "d3", ["bludgeon", "off-hand"]),
        m("dagger", "Dagger", "Dague", 10, 3, 0, 1, "d3", ["off-hand"]),
        m("ensorcelled-weapon", "Ensorcelled Weapon", "Arme ensorcelée", 26, 3, -1, 1, "d3", ["arcane"], note=NOTE_ENS),
        m("executioners-axe", "Executioner's Axe", "Hache du bourreau", 0, 3, -2, 2, "d3+2", ["two-handed", "unwieldy"],
          purchasable=False),
        m("flail", "Flail", "Fléau", 14, 3, 0, 1, "d3", ["off-hand", "wrap"]),
        m("great-club-warhammer", "Great Club/Warhammer", "Grand gourdin/Marteau de guerre", 38, 3, -1, 2, "d3+1",
          ["bludgeon", "two-handed", "unwieldy"]),
        # Printed in the weapon table, in no armoury list (RULES_ASSUMPTIONS.md, A65).
        m("halberd", "Halberd", "Hallebarde", 34, 3, -1, 1, "d3+1", ["brace", "polearm", "two-handed"]),
        m("heavy-axe", "Heavy Axe", "Hache lourde", 42, 3, -2, 2, "d3+1", ["two-handed", "unwieldy"]),
        m("heavy-flail", "Heavy-Flail", "Fléau lourd", 38, 3, -1, 2, "d3+1", ["two-handed", "unwieldy", "wrap"]),
        m("scythe", "Scythe", "Faux", 22, 3, 0, 1, "d3+1", ["sweep", "two-handed"]),
        m("spear", "Spear", "Lance", 16, 3, 0, 1, "d3", ["brace", "polearm", "two-handed"]),
        m("spectral-claws", "Spectral Claws", "Griffes spectrales", 0, 5, 0, 1, "d3",
          ["arcane", "natural-weapon", "poison"], purchasable=False),
        m("spectral-touch", "Spectral Touch", "Toucher spectral", 0, 3, 0, 1, "d3",
          ["arcane", "natural-weapon", "poison"], purchasable=False),
        m("sword", "Sword", "Épée", 18, 3, 0, 1, "d3", ["guard", "off-hand"]),
        m("trampling-hooves", "Trampling Hooves", "Sabots piétinants", 0, 2, 0, 1, "d3", ["natural-weapon"],
          purchasable=False),
        m("zweihander", "Zweihander", "Espadon", 42, 3, -1, 2, "d3+1", ["guard", "two-handed", "unwieldy"]),
        gear(src, "cursed-crossbow", "Cursed Crossbow", "Arbalète maudite", "ranged", 30, 149, RNG, rarity=5,
             traits=tr("arcane", "rare", "reload", "two-handed"),
             profile={"range": 20, "attacks": 1, "rend": -1, "damage": 1, "critDamage": "d6"}),
    ]

    BANNER_EN = (
        "While this fighter is on the battlefield, you can re-roll flee tests.\n"
        "You can re-roll Willpower tests made by friendly fighters while they are within 12\" of this fighter and this "
        "fighter is visible to them."
    )
    ITEMS = [
        # id, English name, French heading, cost, rarity, held, English text
        ("cursed-candelabra", "Cursed Candelabra", "Candélabre maudit", 15, 1, True,
         "Human and Demi-human fighters cannot heal while they are within 6\" of any fighters equipped with this "
         "item."),
        ("dark-hourglass", "Dark Hourglass", "Sablier sombre", 30, 1, False,
         "Once per battle, this fighter can use this item during their activation. If they do so, they can make 1 "
         "additional move."),
        ("ensorcelled-bell", "Ensorcelled Bell", "Cloche ensorcelée", 10, 1, False,
         "Once per battle, you can re-roll a miscast roll made for this fighter."),
        ("grimoire", "Grimoire", "Grimoire", 15, 1, False,
         "Once per battle, after this fighter has made a casting roll, you can re-roll the casting roll."),
        ("spectral-banner", "Spectral Banner", "Bannière spectrale", 25, 1, True, BANNER_EN),
        ("twilight-lantern", "Twilight Lantern", "Lanterne crépusculaire", 4, None, True,
         "Worsen the Armour value of enemy Human and Demi-human fighters by 1 while they are engaged with any "
         "fighters equipped with this item."),
        ("warding-wisps", "Warding Wisps", "Feux follets protecteurs", 10, None, False,
         "Once per battle, you can re-roll an armour roll made for this fighter."),
    ]
    for gid, en, fr, cost, rarity, held, en_text in ITEMS:
        fr_text, _ = src.item_text(fr)
        wargear.append(gear(src, gid, en, fr, "item", cost, 150, fr, rarity=rarity,
                            keywords=["held-item"] if held else [], text=T(en_text, fr_text)))
    data["wargear"] = wargear

    by_fr = {w["name"]["fr"]: w for w in wargear}
    LISTS = [
        ("wraith", "Wraith List", "Liste des Spectres"),
        ("champion", "Champion List", "Liste des Champions"),
        ("practitioner", "Practitioner List", "Liste des Praticiens"),
        ("wretch", "Wretch List", "Liste des Misérables"),
        ("horseman", "Horseman List", "Liste des Cavaliers"),
    ]
    data["armouryLists"] = [
        {"id": lid, "name": T(en, fr), "sourceRef": src.ref(148, fr), "entries": src.armoury_list(fr, by_fr)}
        for lid, en, fr in LISTS
    ]

    # ----------------------------------------------------------------------------
    # Fighters
    # ----------------------------------------------------------------------------
    ETHEREAL = ("ethereal", "Ethereal", "Éthéré",
                "Ignore the Rend value for attacks that target this fighter unless the weapon has the Arcane weapon "
                "trait.")
    SCREAM = ("banshee-scream", "Banshee Scream", "Cri de banshee",
              "The closest visible enemy fighter within 9\" is the target. Roll a dice for this fighter and add its "
              "Willpower value to the result. The commanding player of the target does the same for their fighter. If "
              "the result for this fighter is equal or higher than the result for the target, the target suffers d3 "
              "damage.")
    IMMORTAL_CHAMPION = ("immortal-champion", "Immortal Champion", "Champion immortel",
                         "When this fighter is recruited, pick 1 skill for them.")
    HOLLOW = ("hollow-existence", "Hollow Existence", "Existence creuse", HOLLOW_EN)


    def caster(rid, en, fr, lore_en, n):
        spells = "2 spells from it to be their signature spells" if n == 2 else "1 spell from it to be their signature spell"
        return (rid, en, fr, f"This fighter knows the {lore_en}. When they are recruited, pick {spells}. In addition, at "
                             "the start of each battle they prepare 1 random spell from it.")


    WRAITH_CHAMP = "This fighter can be equipped with wargear from the Wraith List and Champion List from the Spectral Armoury."
    CHAMP_PRACT = ("This fighter can be equipped with wargear from the Champion List and the Practitioner List from the "
                   "Spectral Armoury.")
    TOUCH = ("This fighter is equipped with a Spectral Touch, (included in their recruit cost). They can be equipped "
             "with wargear from the Champion List and the Practitioner List from the Spectral Armoury.")
    DARK, PALE = "lore-of-the-dark-moon", "lore-of-the-pale-moon"

    FIGHTERS = [
        # id, name, category, keywords, cost, limit, stats, lists, fixed, xp, lores, grants, rules, wargear, quote, page
        ("wraith-lord", "Wraith Lord", "leader", ["leader", "wraith", "undead", "fly"], 145, None,
         (5, 3, 6, 5, 4, 4, 6), ["wraith", "champion"], [], (60, "d6"), [], (2, 0, None),
         [("immortal-lord", "Immortal Lord", "Seigneur immortel", "When this fighter is recruited, pick 2 skills for them."),
          ETHEREAL],
         WRAITH_CHAMP, "Follow my lantern's light, and let the living know thy wrath.", 155),
        # Keywords as printed: no Wraith, Undead or Fly keyword (RULES_ASSUMPTIONS.md, A61).
        ("executioner", "Executioner", "leader", ["leader", "mercenary", "human", "witch-hunter"], 165, None,
         (5, 3, 6, 5, 3, 3, 6), ["wraith", "champion"], ["executioners-axe"], (60, "d6"), [], (1, 0, None),
         [IMMORTAL_CHAMPION, ETHEREAL],
         "This fighter is equipped with an Executioner's Axe, (included in their recruit cost). This fighter can be "
         "equipped with wargear from the Wraith List and Champion List from the Spectral Armoury.",
         "Thy judgement has come. Kneel before me.", 155),
        ("amethyst-high-mage", "Amethyst High Mage", "leader", ["leader", "wraith", "undead", "wizard", "fly"], 165, None,
         (5, 4, 6, 5, 3, 5, 5), ["champion", "practitioner"], [], (60, "d6"), [DARK], (0, 2, DARK),
         [caster("master-of-dark-magic", "Master of Dark Magic", "Maître de la magie sombre", "Lore of the Dark Moon", 2),
          ETHEREAL],
         CHAMP_PRACT, "The body is merely a vessel for the soul.", 156),
        ("banshee-matriarch", "Banshee Matriarch", "leader", ["leader", "wraith", "undead", "wizard", "fly"], 185, None,
         (5, 4, 6, 5, 3, 5, 6), ["champion", "practitioner"], ["spectral-touch"], (60, "d6"), [PALE], (0, 2, PALE),
         [caster("master-of-pale-magic", "Master of Pale Magic", "Maître de la magie pâle", "Lore of the Pale Moon", 2),
          ETHEREAL, SCREAM],
         TOUCH, "Gather unto me, wayward spirits.", 156),
        ("amethyst-mage", "Amethyst Mage", "champion", ["champion", "wraith", "undead", "wizard", "fly"], 120, 1,
         (5, 4, 6, 5, 3, 4, 4), ["champion", "practitioner"], [], (40, "d6"), [DARK], (0, 1, DARK),
         [caster("dark-magic", "Dark Magic", "Magie sombre", "Lore of the Dark Moon", 1), ETHEREAL],
         CHAMP_PRACT, "The veil between life and death thins below the waxing moon.", 157),
        # 145 silver in the fighters list, 135 on the scroll: the list cost is kept (RULES_ASSUMPTIONS.md, A62).
        ("banshee-witch", "Banshee Witch", "champion", ["champion", "wraith", "undead", "wizard", "fly"], 145, 1,
         (5, 3, 6, 5, 3, 4, 5), ["champion", "practitioner"], ["spectral-touch"], (40, "d6"), [PALE], (0, 1, PALE),
         [caster("pale-magic", "Pale Magic", "Magie pâle", "Lore of the Pale Moon", 1), ETHEREAL, SCREAM],
         TOUCH, "In pale moonlight, hear my song.", 157),
        # Keywords as printed: no Wraith, Undead or Fly keyword (RULES_ASSUMPTIONS.md, A61).
        ("wraith-champion", "Wraith Champion", "champion", ["champion", "mercenary", "human"], 110, None,
         (5, 3, 6, 5, 3, 3, 5), ["wraith", "champion"], [], (40, "d6"), [], (1, 0, None),
         [IMMORTAL_CHAMPION, ETHEREAL],
         WRAITH_CHAMP, "The harvest of souls has come.", 158),
        ("wraith", "Wraith", "henchman", ["henchman", "wraith", "undead", "fly"], 70, None,
         (5, 4, 4, 5, 3, 3, 4), ["wraith"], [], (20, "d6"), [], (0, 0, None), [ETHEREAL],
         "This fighter can be equipped with wargear from the Wraith List from the Spectral Armoury.",
         "Let the living suffer.", 158),
        ("banshee", "Banshee", "henchman", ["henchman", "wraith", "banshee", "undead", "fly"], 90, None,
         (5, 4, 6, 5, 3, 3, 4), [], ["spectral-touch"], (20, "d6"), [], (0, 0, None), [ETHEREAL, SCREAM],
         "This fighter is equipped with a Spectral Touch, (included in their recruit cost). They cannot be equipped "
         "with any other wargear.", "You shall know my sorrow...", 159),
        ("grave-wretch", "Grave Wretch", "henchman", ["henchman", "wraith", "undead", "fly"], 30, None,
         (5, 5, 6, 6, 2, 2, 3), ["wretch"], [], (0, None), [], (0, 0, None), [ETHEREAL, HOLLOW],
         "This fighter can be equipped with wargear from the Wretch List from the Spectral Armoury.", None, 159),
        ("revenant-host", "Revenant Host", "brute", ["brute", "wraith", "undead", "fly"], 145, None,
         (5, 4, 6, 5, 3, 3, 8), [], ["spectral-claws"], (20, "d6"), [], (0, 0, None), [ETHEREAL],
         "This fighter is equipped with Spectral Claws, (included in their recruit cost). They cannot be equipped "
         "with any other wargear.", "We rise as one.", 160),
        ("spectral-horseman", "Spectral Horseman", "brute", ["brute", "wraith", "undead", "fly"], 130, None,
         (8, 4, 6, 5, 3, 3, 6), ["horseman"], ["trampling-hooves"], (20, "d6"), [], (0, 0, None),
         [ETHEREAL,
          ("ride-them-down", "Ride Them Down", "Piétinez-les !",
           "When this fighter makes a melee attack action, if it charged this activation, it attacks with its "
           "Trampling Hooves (see below), in addition to any other weapons.")],
         "This fighter can be equipped with wargear from the Horseman List from the Spectral Armoury.",
         "Death rides this night.", 160),
    ]

    data["fighters"] = []
    for (fid, name, cat, kws, cost, limit, st, lists, fixed, xp, lores, grants, rules, wg_en, quote_en,
         page) in FIGHTERS:
        lines = src.scroll(name)
        special = []
        for rid, ren, rfr, rtext in rules:
            fr_text = src.bullet_rule(lines, rfr)
            tag = None
            if rid == "banshee-scream":
                # "- **Cri de banshee (*Banshee Scream*) [Action] :** text": the tag leaves the text.
                prefix = f"{rfr} [Action] : "
                assert fr_text.startswith(prefix), fr_text
                fr_text = fr_text[len(prefix):]
                fr_text = fr_text[:1].upper() + fr_text[1:]
                tag = "action"
            special.append(rule(rid, ren, rfr, rtext, fr_text, tag))
        q = src.quote_of(lines)
        data["fighters"].append(
            {
                "id": fid,
                "name": T(name, src.fr_name(name)),
                "category": cat,
                "keywords": kws,
                "cost": cost,
                "limit": limit,
                "stats": dict(zip(["mv", "bl", "bw", "ar", "in", "wl", "lf"], st)),
                "allowedWargearLists": lists,
                "fixedWargearIds": fixed,
                "startingExperience": {"base": xp[0], "dice": xp[1]},
                "knownSpellLoreIds": lores,
                "recruitmentGrants": {"skills": grants[0], "fixedSkillIds": [], "spells": grants[1],
                                      "spellLoreId": grants[2]},
                "specialRules": special,
                "options": None,
                "formOf": None,
                "wargearText": T(wg_en, src.wargear_text(lines)),
                "quote": None if quote_en is None else T(quote_en, q),
                "sourceRef": src.ref(page, src.fr_name(name)),
            }
        )

    # ----------------------------------------------------------------------------
    # Skills
    # ----------------------------------------------------------------------------
    SKILLS = {
        "mighty-apparitions": [
            ("phantom-strike", "Phantom Strike", "Frappe fantôme",
             "Once per battle, while this fighter is making melee attacks, after making the attack rolls, you can pick "
             "1 of their critical hits. That critical hit cannot be parried."),
            ("ghastly-visage", "Ghastly Visage", "Visage effroyable",
             "This fighter causes fear. Enemy fighters that start their activation engaged in melee with a fighter that "
             "causes fear must pass a Willpower test. If they fail, their activation immediately ends.\n"
             "Enemy fighters that also cause fear can ignore this rule."),
            ("shepherd-the-lost", "Shepherd the Lost", "Guider les égarés",
             "Once per battle, if this fighter is not engaged, this fighter can use the following bonus action:\n"
             "Shepherd the Lost [Bonus Action]: Make a Willpower test for this fighter. If passed, pick a friendly "
             "Henchman fighter that is taken down. Set up that friendly fighter within 1\" of this fighter, not engaged "
             "in melee. That fighter is healed d3 life."),
            ("impervious-to-steel", "Impervious to Steel", "Insensible à l'acier",
             "This fighter has an Armour value of 4+."),
            ("lead-the-procession", "Lead the Procession", "Mener la procession",
             "You can re-roll run rolls made for this fighter and for friendly Henchmen while they are within 12\" of "
             "this fighter."),
            ("feed-on-pain", "Feed on Pain", "Se nourrir de la douleur",
             "Each time another fighter is taken down within 6\" of this fighter, this fighter can heal 1 life point."),
        ],
        "gifts-beyond-the-grave": [
            ("lingering-essence", "Lingering Essence", "Essence persistante",
             "Each time this fighter activates, if it has suffered any damage, roll a dice. On a 4+, they heal 1 life "
             "point."),
            ("fade-from-existence", "Fade from Existence", "S'effacer de l'existence",
             "Once per battle, this fighter can use the following bonus action:\n"
             "Fade from Existence [Bonus Action]: This fighter's activation ends. Mark their location with a token and "
             "remove them from the battlefield. At the start of the next round, set them up on the battlefield, in "
             "their previous location or as close to it as possible."),
            ("rise-from-below", "Rise from Below", "Surgir d'en bas",
             "When making a reinforcement roll for this fighter, they automatically Outflank (do not roll a dice). In "
             "addition, you can set them up anywhere on the battlefield floor, more than 6\" away from all enemy "
             "fighters."),
            ("spectral-guardian", "Spectral Guardian", "Gardien spectral",
             "This skill cannot be picked for a Leader.\n"
             "Add 1 to the Attacks value of this fighter's melee weapons while they are within 3\" of your warband's "
             "Leader."),
            # The book names an "Ensorcelled Scythe" that is not in the Spectral Armoury (RULES_ASSUMPTIONS.md, A65).
            ("reaper", "Reaper", "Faucheur",
             "If this fighter is equipped with a Scythe or an Ensorcelled Scythe, add 1 to its Attacks value."),
            ("incorporeal", "Incorporeal", "Incorporel",
             "This fighter can move through terrain features as if they were not there. It cannot end its move in a "
             "terrain feature."),
        ],
    }
    TABLES = [
        ("mighty-apparitions", "Mighty Apparitions", "Puissantes apparitions", 153,
         {"kind": "keywords", "anyOf": [["wraith", "leader"], ["wraith", "champion"]]},
         T("Wraith Leaders and Champions only", "Chefs et Champions Spectres uniquement")),
        ("gifts-beyond-the-grave", "Gifts Beyond the Grave", "Dons d'outre-tombe", 154,
         {"kind": "keywords", "anyOf": [["wraith"]]},
         T("Any Wraith fighter", "N'importe quel combattant Spectre")),
    ]
    data["skillTables"] = []
    for tid, en, fr, page, elig, label in TABLES:
        skills = []
        for sid, sen, sfr, text in SKILLS[tid]:
            skill = {"id": sid, "name": T(sen, sfr)}
            if sid == "spectral-guardian":
                skill["onlyCategories"] = ["champion", "henchman", "brute", "beast"]
            skill["text"] = T(text, "\n".join(src.paragraphs(src.section(sfr))))
            skill["sourceRef"] = src.ref(page, sfr)
            skills.append(skill)
        data["skillTables"].append({"id": tid, "name": T(en, fr), "eligibility": elig, "eligibilityLabel": label,
                                    "sourceRef": src.ref(page, fr), "skills": skills})

    # ----------------------------------------------------------------------------
    # Spell lores
    # ----------------------------------------------------------------------------
    SPELLS = {
        DARK: [
            (1, "spectral-summons", "Spectral Summons", "Convocation spectrale", "cantrip", 7, 9,
             "You can pick up to d3 friendly henchman fighters in Reserve. Set up each fighter on the battlefield, "
             "within 3\" of the caster and more than 3\" from all enemy fighters.",
             "You can pick up to 3 friendly henchman fighters instead of d3.", None),
            (2, "phantom-blade", "Phantom Blade", "Lame fantôme", "enchant", 7, 10,
             "Pick a visible friendly fighter within 6\" of the caster to be the target, then pick 1 of the target's "
             "melee weapons to be a phantom blade until the end of the round. While a weapon is a phantom blade:\n"
             "- It gains the Arcane weapon trait.\n"
             "- Subtract 1 from parry rolls made against its attacks.",
             "Increase the range of the spell from 6\" to 12\".", None),
            (3, "will-o-wisps", "Will o' Wisps", "Feux follets", "enchant", 6, 9,
             "Pick a visible friendly fighter within 12\" of the caster to be the target. The target gains d3 Will o' "
             "Wisps. A fighter cannot have more than 3 Will o' Wisps at any time.\n"
             "Each time a fighter with Will o' Wisps activates, remove 1 Will o' Wisp.\n"
             "Each time a fighter with Will o' Wisps is hit by an attack, remove 1 Will o' Wisp and improve their "
             "Armour value by 1 for that attack.",
             "The target gains 3 Will o' Wisps instead of d3.", None),
            (4, "fell-wind", "Fell Wind", "Vent funeste", "aura", 6, 10,
             "Until the end of the round, the caster has a 9\" aura of fell wind. Friendly fighters who begin a move "
             "while they are within the aura add 1\" to the maximum distance they can move.",
             "Increase the range of the aura from 9\" to 12\".", None),
            (5, "transference-of-essence", "Transference of Essence", "Transfert d'essence", "attack", 9, 12,
             "Place the blast template centred on a point within 12\" of the caster.\n"
             "Each enemy fighter in the template is targeted and suffers 1 damage. Record the total amount of damage "
             "suffered, this is the transference amount.\n"
             "Then, you can place a second blast template centred on a point within 12\" of the caster. You can heal "
             "friendly fighters in the template. Each time you do so, the fighter heals 1 life point and the "
             "transference amount is reduced by 1. The same friendly fighter can be healed multiple times. You can "
             "keep healing friendly fighters in the template until the transference amount is 0.",
             "Increase the range of both templates from 12\" to 18\".", None),
            (6, "infernal-flames", "Infernal Flames", "Flammes infernales", "attack", 9, 13,
             "Place the flame template from the caster. Each fighter in the template is targeted and hit with the "
             "following attack:", "Add 1 to the Damage value.", {"rend": -2, "damage": "d3"}),
        ],
        PALE: [
            (1, "pale-light-blessing", "Pale Light Blessing", "Bénédiction de la lumière pâle", "healing", 6, 9,
             "Pick a visible friendly fighter within 15\" of the caster to be the target. Heal d3 life points to the "
             "target.", "Heal 3 life points instead of d3.", None),
            (2, "chill-to-the-bone", "Chill To The Bone", "Glacé jusqu'aux os", "hex", 6, 10,
             "The closest visible enemy fighter within 3\" is targeted and is chilled to the bone until the end of the "
             "round.\n"
             "While a fighter is chilled to the bone, subtract 1 from their Attack and Parry rolls.",
             "The target fighter is chilled to the bone for the rest of the battle.", None),
            (3, "piercing-shard", "Piercing Shard", "Éclat perforant", "attack", 8, 10,
             "Pick the closest visible enemy fighter within 12\" of the caster to be the target. That fighter is hit "
             "with the following attack:", "Add 1 to the Damage value.", {"rend": -2, "damage": "d3"}),
            (4, "phantasmal-mist", "Phantasmal Mist", "Brume fantasmagorique", "aura", 8, 10,
             "Until the end of the round, the caster has a 3\" aura of phantasmal mist. Improve the Armour value of "
             "friendly fighters by 1 while they are within the aura.",
             "Increase the range of the aura from 3\" to 6\".", None),
            (5, "petrify", "Petrify", "Pétrification", "hex", 8, 10,
             "The closest enemy fighter within 12\" is targeted and is petrified until the end of the round.\n"
             "A fighter cannot make moves during their activation while they are petrified.",
             "Increase the range from 12\" to 15\".", None),
            (6, "eldritch-moonlight", "Eldritch Moonlight", "Clair de lune occulte", "aura", 8, 12,
             "Pick a visible point on the battlefield floor within 12\" of the caster. While a friendly fighter is "
             "within 3\" of that point, add 1 to the Critical Damage value of their melee weapons.\n"
             "The spell remains in play. While this spell is in play, the caster must pass a Willpower test at the "
             "start of their activation, else the spell ends. If they attempt to cast this spell again while it is "
             "still in play, the first instance of it ends (even if they fail to cast it again).\n"
             "If the caster is taken down, the spell ends.",
             "While the spell is in play, friendly fighters are affected while they are within 6\" of that point, "
             "instead of 3\".", None),
        ],
    }
    LORES = [
        (DARK, "Lore of the Dark Moon", "Domaine de la Lune sombre", 151),
        (PALE, "Lore of the Pale Moon", "Domaine de la Lune pâle", 152),
    ]
    data["spellLores"] = []
    for lid, en, fr, page in LORES:
        spells = []
        for roll, sid, sen, sfr, stype, cv, ccv, text, crit, attack in SPELLS[lid]:
            heading = f"{roll} - {sfr}"
            fr_main, fr_crit = src.spell(heading)
            spells.append({"id": sid, "roll": roll, "name": T(sen, sfr), "spellType": stype, "castingValue": cv,
                           "criticalCastValue": ccv, "text": T(text, fr_main), "criticalText": T(crit, fr_crit),
                           "attack": attack, "sourceRef": src.ref(page, heading)})
        data["spellLores"].append({"id": lid, "name": T(en, fr), "die": "d6", "sourceRef": src.ref(page, fr),
                                   "spells": spells})
    return data
