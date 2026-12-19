<!--
  File:     RULES_ASSUMPTIONS.md
  Role:     Register of rule readings, data decisions and open questions
  Author:   Adrien Duclaud
  Created:  2026-10-12
  License:  MIT
-->

# Rules assumptions

Source: Black Death City playtest v1.11 (VO pages as printed) and the French
translation files (updated for v1.11, glossary version 13). Entries written
for v1.10 keep the page numbers of that version; since v1.11 the pages after
p. 48 are 2 pages later and those after p. 72 are 4 pages later. Entries written
for v1.03 keep the page numbers of that version when they say so. Each entry states what the book says, what the code does, and
whether it is settled (`settled`), an assumption waiting for a decision
(`open`) or a data decision (`data`).

Status after step 0: entries marked `open` are implemented as described and
will switch with a single flag if the decision changes.

## Recruitment and equipment

### A01 - Rare scope (settled)

p. 30: "This trait limits the number of fighters in a warband that can be
equipped with this type of weapon at the same time."
Code: the limit applies per warband, counted in fighters equipped with the item.

### A02 - Rare on items (open)

Items print "Rare: 0-1" or "Rare 0-1" (Bomb-bolt, Guild Banner, Loyal
Companion, Wooden Stakes, Grimoire, Grappling Hook 0-2) but the Rare definition (p. 30)
only speaks of weapons.
Code: same per-warband reading as A01.

### A03 - One two-handed weapon per fighter, melee and ranged together (settled)

p. 30: "A fighter can only be equipped with 1 two-handed weapon." The sentence
does not distinguish melee from ranged.
Code: literal reading, an error as soon as a fighter carries two two-handed
weapons of any kind. Consequence: Halberd + Crossbow or Spear + Long Bow are
refused. Decision 2026-10-12: literal reading confirmed.

### A04 - Off-hand weapon carried with a two-handed weapon (settled)

p. 23 and p. 30 only forbid off-hand attacks while a two-handed weapon is
equipped; nothing forbids carrying the off-hand weapon (it stays usable as the
main melee weapon if the two-handed one is a ranged weapon).
Code: warning, not error. Decision 2026-10-12: warning confirmed.

### A05 - Carrying limit and held items (settled)

p. 13: 2 melee weapons, 1 ranged weapon, 1 set of armour, 2 items.
p. 15 and p. 62: held items (Shield, Guild Banner, Lantern/Torch) count as melee
weapons, not items. Since v1.10 a held item cannot be carried with a
two-handed weapon, melee or ranged (error), unless the weapon has the Polearm
trait (p. 30): the polearm then gains Unwieldy (trait added to the weapon line,
info message). The former "-1 Attacks" modifier of v1.03 is gone. A polearm
that is already Unwieldy does not gain the trait twice.

### A06 - Full-plate (settled)

p. 61: no two-handed ranged weapon except the Brace of Pistols. Encoded as a
`forbid-trait` restriction.

### A07 - Bomb-bolt (settled)

p. 61: requires a Crossbow, not the Arbalest (translator note p. 61). Since
v1.03 the item no longer modifies the Crossbow: it gives its own ranged profile
(20", 1, -1, 1D3+1, -, Blast) usable once per battle. The app shows it as an
extra ranged weapon line.

### A08 - Recruitment skills (settled)

Guild Captain 2, Noble Duellist + 1, Witch Hunter 1, Guild Champion 1, every
other profile 0. Picked skills can come from any table the fighter is eligible
for, Veteran Skills included. The Noble's Duellist counts for the No Duplicates
rule (p. 51): no other fighter can take Duellist while he is in the warband.

### A09 - Signature spells (open)

The No Duplicates rule covers skills only. The High Wizard picks 2 distinct
spells. Two casters may share the same signature spell (info message only).

### A10 - Leader in campaign mode (open)

The origin imposes the leader at the start of the campaign only. Since v1.10
(p. 145, Assume Command) any Champion of the warband can assume command; the
per-faction succession tables of v1.03 are gone and `leaderSuccession` is
removed from the data. In campaign mode the code accepts the imposed leader or
any champion flagged with `promotedToLeader`; a henchman cannot be promoted. A
fighter assuming command counts as the Leader for the composition limits and
has the Leader keyword instead of Champion for skill eligibility. Still open:
the Burden of Command (1D6 bonus experience in step 3) and the "Leaderless and
Championless" recruitment order are not enforced by the code.

### A11 - Warband rating of a free recruit (settled)

p. 50: rating = silver cost of all fighters and wargear + experience. Eager to
Prove (Guild Barracks) recruits a Guild Recruit for 0 silver.
Code: the rating uses the profile cost (30), the silver actually paid is kept
in `recruitCostPaid` and only affects the stash. Decision 2026-10-12:
profile cost confirmed.

### A12 - Fighters without a weapon (settled)

p. 24: a fighter without a melee weapon uses the Unarmed Strike. The app warns
but does not block. The Hunting Dog always has its Vicious Bite and no list.

### A13 - Hunting Dog skills (open, campaign only)

Soldier's Cunning reads "Any Mercenary" and the Hunting Dog has the Mercenary
keyword, Veteran Skills read "Any fighter". Code: literal reading, the dog is
eligible to both tables.

### A14 - Black Rot (settled for v1.03)

No general rule in the playtest; the roster has 3 boxes. The app keeps a 0-3
counter and warns at 3. The only faction rule using Black Rot levels (Street
Pulpit, Blighted Cloister) refers to Chapter 5, which is not published: no
automatic effect.

### A15 - Jars of Canal Leeches (settled for v1.03)

Roster field without rules. Stored as a counter in the stash, excluded from the
warband rating like the rest of the stash.

### A16 - Ranged weapon warning for one-use weapons (settled)

The brief asked for a warning on "ranged weapons without possible reload".
Decision 2026-10-12: an info message on weapons with the One-use trait
(Fire Bombs): 1 attack per battle (p. 29).

### A17 - Start of campaign mode (settled)

The book does not say when the recruitment rules stop applying. Decision
2026-10-12: the first battle recorded in the log switches the warband to
campaign mode; undoing that battle switches it back to recruitment.

### A18 - Purchases during the campaign (open)

Chapter 5 (income, trading) is not published. Fighters and wargear added in
campaign mode are not taken from the stash automatically: the stash silver is
edited by hand, or entered as negative silver in a battle.

### A19 - Fighters lost in battle (open)

"Fighters lost" is a roster counter without rules in v1.03. A fighter ticked
as lost in a battle gets the status "dead", leaves the warband rating and is
kept in the "dead or retired" list with its history. The status can be
changed by hand (eg. back to active once Chapter 5 says a fighter recovers).

### A20 - Injuries and advancements (open)

The lasting injury table and advancements belong to Chapter 5. Both are free
text with optional effects on the characteristics, entered with
"improve" / "worsen" buttons (stored as raw deltas, -1 Blade meaning 4+ to 3+).

## Verminkin

### A21 - Profile limits raised by an origin (settled)

p. 74: Acolytes of Plague "can include 0-2 Pox Priest Apprentices", Sparkseer
Coven "0-2 Rolling Contraptions", while the scrolls print 0-1.
Code: the origin's `profileLimits` replace the scroll limit for that warband
(wizard catalogue and `composition.profileLimit`). The wizard writes the
official profile names (Pox Priest's Apprentice, Rolling-Contraption) rather
than the plural spelling of p. 74.

### A22 - Move value rolled for each move (settled)

p. 92: the Rolling-Contraption has a Move value of 2D6". Code: the Move is
stored as the dice expression "2D6" and displayed 2D6" in French; a Move
modifier is carried by the expression (eg. "2D6-1"), never rolled in advance.

### A23 - Full-plate in the Verminkin Armoury (open)

p. 81 copies the Guild text: no two-handed ranged weapon "with the exception of
a Brace of Pistols", a weapon the Verminkin cannot buy. Code: the restriction
applies to every two-handed ranged weapon, with no exception. Today only
Verminkin Champions, Assassins and Sparkseers can take Full-plate; the
Sparkseer List two-handed guns are therefore refused with it.

### A24 - Wargear changing characteristics and weapons (settled)

Heavy Plating: -1 Move, applied to the displayed and printed characteristics
(Rat-Mutant 5" becomes 4"). Wheel-Spikes: the Crushing Bulk weapon line shows
Rend -2; the Splat! attack stays described in the special rule text.

### A25 - Battle-time effects not tracked (settled)

Engineering points (1D3, 3 with Mad Tinkerers), the Giant Rat summoned by a
Bomb Rat, entwined and doomed fighters, the Fighting Pits fight: none of these
is stored on the roster. Fighting Pits experience is entered like any bonus
experience, in the battle log.

### A26 - Rat-Mutant keywords (data)

p. 91 prints "Brute, Verminkin, Ogre": the Ogre keyword is kept. v1.03 removed
Incredible Strength, so the keyword has no effect in the app.

## Death Covens

### A27 - Lycanfell Beast (settled)

p. 106: the Lycanfell Beast has no cost and no starting experience; it replaces
the Lycanfell Noble when he transforms. Code: profile with `formOf:
"lycanfell-noble"`. It is not in the wizard catalogue (shown inside the
Noble's scroll), recruiting it raises `composition.notRecruitable`, and the
print view adds its block right after the Noble: its own characteristics and
Wulfen Claws, none of the Noble's wargear, skills or injuries (Vestiges of the
Noble), no cost and no experience.

### A28 - Misbegotten bloodline mutations (settled)

p. 108: at recruitment, 1 mutation at most, each with a silver cost. Code:
profile `options` (max 1). The cost is paid from the 1000 silver and counts in
the warband rating like the profile cost (A11). Wulfen Legs and Hulking Form
replace Move and Life before any modifier; Bat Wings add the Fly keyword.

### A29 - Thralls and experience (settled)

p. 96: "Fighters with the Thrall keyword do not gain experience." Code: the
Thrall keyword carries `gainsNoExperience`; the campaign experience fields of
Thralls are disabled and a Thrall with experience raises
`experience.notGained`. Their starting experience is 0 anyway.

### A30 - Dire Wolves of The Hunt Descends (settled)

p. 94: any number of Dire Wolves, not counted towards the Beasts limit. Code:
origin `uncappedFighterIds`; they still count towards the 15 fighters limit,
which the sentence does not lift.

### A31 - Kingsguard (settled)

p. 104: "This skill can only be picked for a Champion." Code: skill
`onlyCategories: ["champion"]`, checked with the effective category, so a
Champion promoted to lead the warband can no longer pick it.

### A32 - Effects outside the roster (settled)

Summoned Zombies and Skeletons, witchfire tokens, Immortal Slumber and
Supernatural Healing (temporary Leader), the Skeleton & Thrall injury table,
the free Zombie (Embalmer's Hall) and Dire Wolf (Grand Pavilion): kept as rule
texts. A free recruit in campaign mode costs nothing to the stash anyway (A18).
Full-plate keeps the Guild text as in A23; the Coven Armoury has no ranged
weapon at all.

## The Blighted Cloister

### A33 - Limits lifted by an origin (settled)

p. 114: "can recruit any number of Cloister Knights" (Knights-Militant) and "of
Rot Demons" (The Anointed One), while the scrolls print 0-3. Code: an origin
`profileLimits` entry with `limit: null` removes the scroll limit. The 0-2
Cloister Sorcerers of the Priesthood of Sorcerers use the same field as A21.

### A34 - Wargear included in the recruit cost (settled)

Knight-Abbot, Cloister Champion and Cloister Knight come with Full-Plate, the
Rot Demon and the Demonic Rot-Herald with a Demonic Rot Blade, the Rot-Colossal
with a Great Demonic Rot Blade. Code: fixed wargear, free, present from
recruitment; removing it raises `wargear.fixedMissing`.

### A35 - Demonic Familiar price (settled)

The Practitioner Item List prints 30 silver (p. 118), the item description 20
(p. 120). Code: the list price is paid, as for every item bought from a list;
`check:data` keeps a warning on this difference.

v1.11 (p. 124): the item sheet now prints 30 silver, like the list. Reference
price set to 30; the checker no longer reports the difference.

### A36 - Demonic Rot Strike Rend (open)

The melee weapons table gives Rend -1 (p. 119), the Rotling scroll "-"
(p. 131). Code: the table value (-1).

### A37 - Cuirass without a list (data)

The Cuirass is described p. 120 but appears in no Cloister list, so no fighter
can buy it. It stays in the data (warning in `check:data`).

### A38 - Epithets (settled)

p. 118: a D66 table of epithets "for a Blighted Cloister fighter of renown or
demon", translated by the glossary. The wizard offers an epithet button next
to the random name; the epithet is added to the name as text ("Gideon, Prince
des Vers"), in the interface language.

### A39 - Secluded Scriptorium tally (data)

"Record an ongoing tally on your Warband Roster": a stronghold tracker starting
at 0, named "Ancient scrolls tally" / "Total des parchemins anciens" by the
app (the book gives it no name).

### A40 - Battle set-up assistant (settled)

The assistant follows "Setting Up the Battle" (p. 17) and the scenarios
(Chapter 3). Readings:

- Underdog: the lower warband rating; a tie is settled by a roll-off whose
  winner is the underdog (rerolled while equal).
- Battle groups: sizes as equal as possible ("Battle Groups", p. 35),
  computed from the active fighters of a saved warband or the number typed in.
  The number of groups comes from the "Each warband is split into N battle
  groups" sentence; Street of Death splits its warbands its own way (the
  Defender's hit and escort), so the assistant shows the text and lets the
  players set the number. Who goes in which group is the players' choice; the
  random split is only a convenience.
- Prepared spells (p. 34): 1 roll on each known spell lore, signature spells
  always prepared, a roll on a signature spell has no effect and is not
  re-rolled. Lores gained otherwise than by the profile are not rolled.
- Twist tables are rolled with their own die (1D6, or 1D3 for The Chapel).

### A41 - Group campaigns without campaign rules (settled)

Chapter 5 "Campaigns" was not published in playtest v1.03, and the group
campaign screen predates it. A group campaign
only records its warbands (saved in the app or typed in) and the battles they
fought (scenario, twist, underdog, winner or draw), with a standings table that
counts battles, victories, draws and defeats. No campaign rule is invented;
the aftermath of a battle stays in each warband's battle log.

### A42 - Female names and warband names (settled)

The book gives one D66 name table per faction and a single rule for female
names, in the Death Covens chapter (p. 96 in v1.10): "you can make a name
sound more feminine by adding '-a' to a name ending in a consonant (eg.
Barovyr becomes Barovyra)". The app applies this rule to the Death Covens
only. Since v1.11 the Guild Mercenaries have three D66 tables (p. 75): male
names, female names and surnames; they are in the faction data
(`nameTable`, `femaleNameTable`, `surnameTable`) and a random Guild name is a
first name of the chosen table followed by a surname. The female D66 tables
of the Verminkin and The Blighted Cloister, and the warband name tables of
every faction (a head and a complement, in French), are house tables,
written in the style of the book tables and marked as not official in the
interface. They live in `src/features/names/houseNames.ts`, outside the
faction data files.

### A43 - Recruit buttons greyed out (settled)

The wizard greys out "Recruit" when one more fighter would break a
recruitment rule of p. 50 (15 fighters, exactly 1 Leader, category maximums,
0-X profile limits and their origin overrides, the Leader imposed by the
origin) or cost more than the silver left (fighters and wargear already
bought, p. 49). Fighters taken out of their category limit by the origin
(Dire Wolves) are not counted. The diagnostics panel keeps reporting the
same rules for a warband imported or built before this change.

## Campaign chapter preview

Playtest v1.10 publishes the chapter (p. 133 to 166, translated in
`sources/fr/12_campagne.md`): the entries below describe the preview data, which
is kept until the campaign features read the published chapter, and their page
numbers are those of the preview.

Source: pages 137 to 140 and 153 to 156 of the Campaign chapter, shared as a
preview on the official Discord (received 2026-10-26). They were not part of a
published playtest version: the data lives in `src/data/campaign/preview.json`
and nothing in the warband rules engine reads it yet. Page numbers are those
printed on the preview.

### A44 - Blast weapon with critical damage (open)

p. 140: the Dwarven Bomb prints Damage 2 and Critical Damage 1D3+1 with the
Blast trait, while playtest v1.03 (p. 31) says a Blast weapon does not score
critical hits (its Damage became the old Critical Damage).
Data: profile kept as printed. Question: should it read Damage 1D3+1, no
critical damage, like the other Blast weapons of v1.03?

### A45 - Numbers of the last two wondrous tonics (data)

p. 137: the Curiosities table lists "15 - Tonic of Mind" and "16 - Tonic of
Levitation" in the 41-46 group; p. 139 prints them 45 and 46.
Data: 45 and 46, so each D66 value of the table is used once.

### A46 - Scouting party and search party (open)

p. 153 to 156 say "scouting party", "explore the City" and "exploration
roll"; p. 137 and 140 and playtest v1.03 (Hunting Dog, Dire Wolf, Explorer's
Instincts, Fortified Keep) say "search party", "search the city" and "search
roll". Read as the same step. Translation: "groupe d'éclaireurs" for scouting
party, "groupe de fouille" kept for search party until the author unifies them.

### A47 - Hunting Dog exploration re-roll (open)

p. 155, example: the Hunting Dog grants a re-roll of the units dice only.
v1.03 (p. 66) lets a search party with a Hunting Dog re-roll the whole
exploration roll. Data unchanged (v1.03 text); to settle before an exploration
assistant counts re-rolls.

### A48 - Step of the aftermath sequence (open)

p. 153: Explore the City is "Step Four" of the aftermath sequence. The Blighted
Cloister (v1.03, Militant Order) grants its extra re-roll "in step 5 of the
aftermath sequence" when searching the City. Data: `aftermathStep: 4`, as
printed on the preview.

### A49 - Into the Catacombs score (settled)

p. 154 (v1.11): dice are added until a 1 is rolled or the total reaches 10.
v1.10 printed the scores 1, 2, 3-5, 6-9 and 10+ and did not say whether the
stopping 1 is added. v1.11 prints 1, 3, 4-5, 6-9 and 10+: the stopping 1 is
added, a score of 2 cannot happen. Data: no score is computed.

### A50 - Alms Box silver (open)

p. 156: Hallowed Ground 1-2 gives 6D6 silver, more on average than the 3-5
(2D6 and a curiosity) and 6 (1D6x5 and a relic) results. Kept as printed;
possible misprint for 1D6 or 1D6x5.

### A51 - Confront them Head On (settled)

p. 154: "If the total exceeds 15 or more". Read as 15 or more.

## Campaign rules (v1.10)

### A52 - Skeleton Warrior wargear lists (settled)

p. 98 (v1.10) prints a Skeleton Warrior List (Longbow, Shortbow) in the Coven
Armoury, but the Skeleton Warrior scroll only named the Main List.
Decision 2026-11-09: the Skeleton Warrior can use both lists. Confirmed by
v1.11 (p. 114): the scroll names both lists.

### A53 - Relics in the warband rating (settled)

p. 50: the warband rating is the silver cost of all fighters and their
wargear, plus their experience. p. 158: relics are found, not bought, and some are Stash Items that
no fighter carries. Decision 2026-11-09: a relic carried by a fighter counts
for its silver cost in the warband rating; a Stash Item does not, like the
rest of the stash. Not computed yet: the code has no relic catalogue.
v1.11 (p. 163): the box now says "Do include the cost of relics".

### A54 - Silver for sold wargear (settled)

p. 151 (v1.10): the text said "half their cost (rounding down)", the box
below "50% silver cost (rounding up)"; decision 2026-11-09: round down.
v1.11 (p. 156) prints "rounding up" in both places: sold wargear gives half
its cost, rounded up. Curiosities and relics are sold for their full cost.
Not computed yet: the code has no selling step.

### A55 - Stronghold level and income (settled)

p. 137: the stronghold is level 1 for 0 to 2 battles fought (income 3D6x5),
level 2 from 3 to 7 (4D6x5) and level 3 from 8 (5D6x5); each new level gives
1 stronghold upgrade. The table is in `common.json`
(`campaign.strongholdLevels`) and `strongholdLevel()` reads it with the
`battlesFought` counter of the warband. The choice of the upgrades is not
recorded on the warband yet.

## Rules of v1.11

### A56 - Domination marks in the twists of No Quarter (open)

p. 41: since v1.11 the Domination objective scores victory marks (1 for each
quarter controlled, battle won at 8). The twists p. 42 still say "domination
marks" (The Forsaken Quarter, Turf War, The Critical Quarter). Read as the
same marks: Turf War gives 3 victory marks instead of 1, The Critical
Quarter 1 additional victory mark. The translation keeps the printed term.

### A57 - Battle groups of the Ambusher in Street of Death (open)

p. 47: since v1.11 "the Ambusher's warband is divided into 3 battle groups"
(2 before); one of them is set up, then "the other battle group starts in
reserve", in the singular. Read as: the 2 other battle groups start in
reserve. The battle assistant proposes 3 groups for the Ambusher and 2 for
the Defender through the group selector, as the scenario gives no single
number.

### A58 - Scenario table with a second roll (data)

p. 35: a 6 on the scenario table asks for another dice: 1-3 Street of Death,
4-6 Ruined Halls. The Find becomes scenario V and Street of Death scenario
VI. The scenario reader keeps the number of the book (1 to 7) in its
addresses, so an address or a saved battle set-up written before v1.11 with
scenario 5 or 6 now opens the other of the two scenarios. The battle
assistant rolls the second dice by itself when the first is a 6.
Since v1.20 the table is rolled with 2D6 (p. 35) and each row names one
scenario: the second roll is gone and the battle assistant adds its two dice.

### A59 - List of the four actions (open)

p. 23: the paragraph "There are 4 actions a fighter can make" of v1.10 is no
longer printed in v1.11 (the page gained the Outnumbered rule); the actions
are still named p. 19 and each keeps its section. The translation keeps the
paragraph.

### A60 - Reminder sheet behind the rules (open)

p. 172: the reminder sheet of v1.11 still prints the v1.10 text for the run
and charge moves and has no line for the consolidation move or the
Outnumbered rule. Kept as printed in the translation. Same in v1.20
(p. 196), which only follows the reinforcements table and adds Sweep.

### A61 - Keywords of the Executioner and the Wraith Champion (settled)

Settled by v1.21 (p. 156 and 159): both scrolls now print "Wraith, Undead,
Fly"; the data follows them and the reading below no longer applies.

p. 155 and 158 (v1.20): the Executioner is printed "Leader, Mercenary, Human,
Witch Hunter" and the Wraith Champion "Champion, Mercenary, Human", with no
Wraith, Undead or Fly keyword, although both have the Ethereal rule, belong
to the Nachtwraiths and pick a skill when recruited, while both Nachtwraith
skill tables ask for the Wraith keyword. Probably left over from another
scroll. Read as printed: the data keeps these keywords, so these two profiles
can only pick Veteran Skills, roll on the normal injury table and are
affected by the Cursed Candelabra and the Twilight Lantern as Humans. The
other reading (Leader or Champion, Wraith, Undead, Fly) is one line in
`scripts/generators/nachtwraiths.py`.

### A62 - Cost of the Banshee Witch (settled)

Settled by v1.21 (p. 148 and 158): 135 silver in the fighters list and on
the scroll; the data follows them and the reading below no longer applies.

p. 147 and 157 (v1.20): 145 silver in the fighters list, 135 silver on her
scroll. Read as 145, the cost of the fighters list, which is the one the data
checker compares the data with. The translation keeps both values.

### A63 - The Shade of the Old Village Hall (settled)

Settled by v1.21 (p. 146): Place of Gathering recruits a Grave Wretch.

p. 145 (v1.20): Place of Gathering lets the warband "recruit a Shade", a
profile that is in neither the fighters list nor the scrolls (a Grave Wretch,
or a profile yet to come). The rule text is kept as printed and no profile is
added.

### A64 - List prices of the Spectral Armoury (settled)

Settled by v1.21 (p. 149): the Wretch List prints the Flail at 14 silver and
the Cursed Candelabra at 15, as the other lists do.

p. 148 (v1.20): the Cursed Candelabra costs 15 silver in the Champion List
and on its description, 25 in the Wretch List; the Flail costs 14 in the
Wraith List and in the weapon table, 18 in the Wretch List. Read as printed:
each list keeps its price (`armouryLists`), as the format allows; the checker
reports both as warnings.

### A65 - Halberd and Ensorcelled Scythe of the Nachtwraiths (settled)

Settled by v1.21 (p. 149 and 155): the Halberd is in the Wraith List at 34
silver and the Reaper skill only names the Scythe. The Reaper bonus is still
not computed.

p. 149 and 154 (v1.20): the Halberd is in the Spectral Armoury weapon table
but in no armoury list, so no profile can buy it; the Reaper skill names an
"Ensorcelled Scythe" that is not in the armoury. The Halberd is in the data
without a list (warning of the checker); no Ensorcelled Scythe is added and
the Reaper bonus is not computed.

### A66 - Champion List items also printed in a Henchman's list (data)

Since v1.20 some items of a Champion List are also printed in a list a
Henchman uses: the Ancient Banner in the Skeleton Warrior List (p. 106), the
Cursed Candelabra in the Wretch List (p. 148). Read as: the Henchman may take
the item through his own list. `henchman.championItem` is only reported when
no other list of the scroll holds the item.

### A67 - Texts of scenarios VIII and IX (open)

p. 52 (v1.20): Pails of Water reduces the burn score "to a minimum of 1",
while the score starts at 0. p. 54: First to Arrive lets the underdog deploy
within 12" "instead of 6"", while the scenario already deploys within 12".
Both kept as printed in the translation; the battle assistant shows the text
and computes nothing from it.

v1.21 (p. 55) replaces First to Arrive (the underdog adds 1 to run rolls in
the first round): that half is settled. Pails of Water (p. 53 in v1.21) is
unchanged and stays open.

## Data decisions

### D01 - Number of Guild Mercenaries profiles (data)

The book lists 13 profiles (4 leaders, 5 champions, 2 henchmen, 1 brute,
1 beast). The step 0 brief said 12.

### D02 - French texts without the original terms (data)

The translation files write every game term as "bande (_warband_)". The JSON
keeps clean French text; the original term is shown in the interface through
the keyword and trait tables.

### D03 - English typos fixed in the data (data)

"to ignited" (Flaming Weapon), "[1o+]" (Will of The Saints), the long s in
the quotes ("a attack", "it's Rend" and "actionmust" are fixed in v1.03 itself).
Verminkin: "equal or less than than" and "in the template it is hit" (Bomb
Rat), "it's Rend" (Engineer), "doomed ." (Doom), missing final stops (Rickety
Workshop origin, Tunnel from Below). The single "half" character of Shadow
Lurker is written 1/2". Death Covens: "from of the forest", "This fighters
melee weapons", "killed. You can", "the attacking fighters suffers", "Once per
battle fighter can use", "3 witchfire token", "Improve" in mid-sentence and the
final colon of Ethereal Armour, "castor's", "a stone talons", "a biting fangs
bite", the comma before "(pg xx)" of the summon spells, and the long s of the
quotes. The Blighted Cloister: "Of a 4+" (Vessel of Black Rot), "rotten
insides's activation", "the target,." (Putrid Blessing), the final comma of Scry
Ancient Scrolls, the "Step 3 of the Aftermath Sequence. After earning" break
(Demon Injury Table), missing final stops of several critical casts, and the
long s of the quotes. "Torchlight/Lantern" is stored as "Lantern/Torch", the
list spelling. "Chapter house" is stored as "Chapter House".

### D04 - Club/Mace/Hammer (data)

One wargear entry. The rules chapter example (p. 14) calls it "Club" with the
same profile.

### D05 - Accent colour per faction (settled)

The brief asks for one accent colour per faction; the style guide
(CHARTE_GRAPHIQUE_BDC.md, section 2) forbids any colour, including to tell
factions apart. Decision 2026-10-12: strict grayscale everywhere, factions are
told apart by their shield and name. `assets.accentColor` stays null.

### D06 - Wizard and Witch Hunter keyword names (data)

"Witch Hunter" and "Mercenary" stay in English in French (glossary). "Wizard"
becomes "Sorcier", "Priest" "Prêtre", "Dog" "Chien", "Aristocrat"
"Aristocrate".

### D07 - Recruitment steps (data)

The book numbers "Step 5" twice (p. 50). The app uses 6 steps as listed p. 49.

### D08 - Move to playtest v1.03 (data)

Decision 2026-10-12: the app follows v1.03. Changes carried into the data:
blackpowder weapons deal 2 damage; Blast weapons have their former critical
damage as Damage and no critical hits; no ranged weapon has both Heavy and
Reload; Unwieldy is gone from ranged weapons (it stays on melee weapons and in
the trait list); new prices; new Ogre Arbalest in the Ogre List; Grimoire
Rare 0-1; Incredible Strength removed from the Mercenary Ogre; Witch Hunter's
Recite Holy Litanies tagged [Action]; Reload reminder "Forgo a Move or Action
to reload"; Duellist and Shooting Drills reworded. Pages printed from p. 26 on
moved by 2, the off-hand weapon rule moved from p. 24 to p. 23. `npm run
check:data -- --sources` checks every `sourceRef.md` heading against the
translation.

### D09 - Attack tables inside rule texts (data)

Rules that print a small Rend / Damage table in the middle of a text (Bomb
Rat, Splat!) keep it as a sentence at the end of the text: "Rend -2, Damage
1D3" / "Perforation -2, Dégâts 1D3". Spells keep their table in the `attack`
field, as for the Guild Mercenaries.

### D10 - Faction order (data)

Factions are listed in book order (Guild Mercenaries, Verminkin, Death Covens,
The Blighted Cloister), from the page of each chapter, so a new warband starts
on the Guild Mercenaries as before.

### D11 - Campaign preview kept apart (data)

The Campaign chapter preview (Curiosities, Explore the City) is stored in
`src/data/campaign/preview.json` with its own schema
(`src/data/campaign/schema.ts`, status `preview`), outside the folder scanned
for faction files. `common.json` keeps `campaign.status` at `not-published`
and its exploration table empty until a playtest version publishes the
chapter. Texts are taken as printed except the corrections listed in A45 and
in the translator notes of `sources/fr/12_campagne-avant-premiere.md`.

Since playtest v1.10 `common.json` sets `campaign.status` to `published` and
carries the stronghold levels; the preview file stays until the campaign
features (holdings, exploration, relics) are built from the published chapter.

### D12 - Move to playtest v1.10 (data)

Decision 2026-11-09: the app follows v1.10. Changes carried into the data:
new Polearm trait (Halberd, Spear and the faction polearms) and the held item
rule of A05; Long Bow 28", damage 1D3, 26 silver; strongholds lose their
income (A55) and their text is split into flavour and special rules; 6
stronghold upgrades per faction (`strongholdUpgrades`); `campaignRules` and
`leaderSuccession` removed from the faction files (A10); name tables moved
after the skills (p. 66, 86, 104, 132); Guild Mercenaries: Noble 150 silver
with a Noble's Rapier (not purchasable) and Seasoned Warrior instead of the
Duellist skill, Plague Doctor 0-1, Ogre Great Weapon without Unwieldy; Death
Covens: new Manservant (0-3), Skeleton Warrior List and Coven ranged weapons
(A52), Woodland Estate and Trophy Hall keep the ids `grand-pavilion` and
`bestial-trophies`; The Blighted Cloister: boons, Demonic Strength, epithets
moved to p. 132 with the names; new Demi-Human keyword.

### D13 - Move to playtest v1.11 (data)

Decision 2026-11-14: the app follows v1.11. Changes carried into the data:
`sourceVersion` and the page numbers (chapter 4 and the Guild Mercenaries 2
pages later, the other factions and the campaign chapter 4 pages later; the
generators add `PAGE_SHIFT` to the v1.10 pages they hold); Guild Mercenaries:
Bomb-bolt added to the Witch Hunters List, "Longbow" and "Shortbow" in one
word (ids unchanged), Gormen instead of Georg in the male names, new
`femaleNameTable` and `surnameTable` (A42); Death Covens: Supernatural
Healing names the Leader, Skeleton Warrior scroll with both lists (A52); The
Blighted Cloister: Demonic Familiar at 30 silver (A35). Scenarios are read
from the translation: seven scenarios, scenario table with a second roll
(A58). Rules with no data or code yet, carried in the translation only: run
and charge rolls, consolidation move, Outnumbered, victory marks, experience
of the defending fighter, wargear sold for half its cost rounded up (A54),
trinkets 12 to 16 reordered.

### D14 - Move to playtest v1.20 (data)

Decision 2026-12-06: the app follows v1.20. Changes carried into the data:
`sourceVersion` and the page numbers (chapter 4, the Guild Mercenaries and
the Verminkin 4 pages later, the Death Covens 4 or 5, The Blighted Cloister
6, the campaign chapter 24; the generators add 8 to the v1.10 pages they
hold, 10 for The Blighted Cloister); new faction Nachtwraiths
(`nachtwraiths.json`, generated from `13_nachtwraiths.md`, shield cut from
the "Factions of the City" page), named "Spectres de la Nuit" in French
(glossary decision H22); `nameTable` may be null (the Nachtwraiths have no
name table, the random fighter name button is hidden); new weapon trait
Sweep and keywords Wraith and Banshee in `common.json`.

Hollow Existence: p. 174 no longer says that Thralls earn no experience;
the Skeleton Warrior, Zombie, Zombie Ogre, Gargoyle and Grave Wretch have the
Hollow Existence special rule instead ("cannot earn experience, cannot make
off-hand attacks"). `gainsNoExperience()` reads the special rule id
`hollow-existence`; the Thrall keyword loses its `gainsNoExperience` flag.
The off-hand part is text only.

Existing factions: Guild Mercenaries (Guild Banner in the Main List at 15,
Heavy Axe 42, Flamethrower 70, Silver Bullets, Noble's Rapier without a
price, Kennels and Armourer tallies, Rallying Cry, Fight Till the End,
Healing Essence 9+); Verminkin (Assassin List, Uncanny Dodge, Ensorcelled
Throwing Stars, Cuirass, Scrap-heap Armourer in place of the Smuggler's Den,
Run the Roofs, costs); Death Covens (Manservant 0-1, Master's Bidding,
Skeleton Guard, Mesmeric Gaze, Death March, Ancient Banner 15); The Blighted
Cloister (Ram Horns as an attack line inside the rule text, as in D09, Black
Blood, Vessel of Black Rot, Cloister Icon 15, Sling 12). Tallies of the
stronghold upgrades and the Skeleton Guard and warden profiles are text only:
no tracker is added to the warband yet.

Scenarios are read from the translation: nine scenarios, scenario table
rolled with 2D6 (A58). Rules with no data or code yet, carried in the
translation only: The Closest Enemy Fighter, Guard against critical hits,
the Delayed reinforcement result, treasure carried by Thralls, the
Legendary Blade properties limited to the weapon.

The page numbers of the diagnostics (`src/rules/catalog.ts`), which still
held the v1.10 pages, now follow v1.20 too (chapter 4 and the Guild
Mercenaries 6 pages later than in v1.10, the Death Covens 8); the message
for experience given to a fighter that earns none points to the Skeleton
Warrior scroll (p. 118), where Hollow Existence is printed.

### D15 - Move to playtest v1.21 (data)

Decision 2026-12-19: the app follows v1.21, a corrective release published
five days after v1.20. Changes carried into the data: `sourceVersion`; the
page numbers, every printed page being 1 more than in v1.20 because the
cover is now numbered (printed page = PDF page; the generators add 9 to the
v1.10 pages they hold, 11 for The Blighted Cloister, 1 to the v1.20 pages of
the Nachtwraiths), except the weapon traits, which move from p. 29-30 to
p. 28-29, before the Ranged Attack and Hide actions.

Nachtwraiths: Executioner and Wraith Champion with the keywords Wraith,
Undead, Fly (A61); Banshee keyword on the Banshee Matriarch and the Banshee
Witch; Banshee Witch at 135 silver with a Blade value of 4+ (A62); Halberd
in the Wraith List (A65); new armoury list `wraith-ranged` (Wraith Ranged
Weapon List) holding the Cursed Crossbow, open to the Wraith only, so the
Wraith Lord, the Executioner and the Wraith Champion can no longer buy it: a
saved warband that gave them one is reported by `wargear.notAllowed`, no
migration removes it; Wretch List prices (A64); Place of Gathering and House
of Mercy texts (A63).

Rules with no data or code, carried in the translation only: the casting
roll now includes the Willpower value of the caster (same total as before),
the twists of scenario III score victory marks, First to Arrive of scenario
IX adds 1 to run rolls (A67).

The roster page of the diagnostics catalogue (`blackRot.full`, "Feuille de
bande"), which still held a v1.03 page, now points to p. 198.
