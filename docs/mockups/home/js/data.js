// The questions, their answers and the texts of the page (specs.md, The questionnaire).
const STAGES = [
  { id: "acts-1-3", place: "campaign", label: "Acts 1–3", file: "filtersmith-1-acts-1-to-3.filter" },
  { id: "acts-4-6", place: "campaign", label: "Acts 4–6", file: "filtersmith-2-acts-4-to-6.filter" },
  { id: "tier-1-5", place: "maps", label: "Tier 1–5", file: "filtersmith-3-maps-tier-1-to-5.filter", tier: 4 },
  { id: "tier-6-10", place: "maps", label: "Tier 6–10", file: "filtersmith-4-maps-tier-6-to-10.filter", tier: 8 },
  { id: "tier-11-14", place: "maps", label: "Tier 11–14", file: "filtersmith-5-maps-tier-11-to-14.filter", tier: 12 },
  { id: "tier-15-up", place: "maps", label: "Tier 15+", file: "filtersmith-6-maps-tier-15-up.filter", tier: 15 },
];

const CLASSES = {
  warrior: ["Warrior", ["one-hand-mace", "two-hand-mace", "shield"], "armour"],
  ranger: ["Ranger", ["bow", "quiver"], "evasion"],
  witch: ["Witch", ["sceptre", "wand", "staff", "focus"], "es"],
  sorceress: ["Sorceress", ["wand", "staff", "focus"], "es"],
  mercenary: ["Mercenary", ["crossbow"], "armour-evasion"],
  monk: ["Monk", ["quarterstaff"], "evasion-es"],
  huntress: ["Huntress", ["spear", "buckler"], "evasion"],
  druid: ["Druid", ["staff", "talisman"], "armour-es"],
  shadow: ["Shadow", ["dagger", "trap"], "evasion-es"],
  duelist: ["Duelist", ["one-hand-sword", "two-hand-sword"], "armour-evasion"],
};

// Each weapon: its name, and a base NeverSink names, drawn on the preview once the weapon is chosen.
const MAIN_HAND = {
  crossbow: ["Crossbow", "Desolate Crossbow"],
  bow: ["Bow", "Cavalry Bow"],
  spear: ["Spear", "Akoyan Spear"],
  quarterstaff: ["Quarterstaff", "Aegis Quarterstaff"],
  "one-hand-mace": ["One-hand mace", "Crown Mace"],
  "two-hand-mace": ["Two-hand mace", "Cultist Greathammer"],
  "one-hand-sword": ["One-hand sword", "Commander Sword"],
  "two-hand-sword": ["Two-hand sword", "Two-hand sword"],
  dagger: ["Dagger", "Honed Dagger"],
  sceptre: ["Sceptre", "Omen Sceptre"],
  wand: ["Wand", "Attuned Wand"],
  staff: ["Staff", "Chiming Staff"],
  talisman: ["Talisman", "Alpha Talisman"],
  trap: ["Trap", "Clockwork Trap"],
};
const OFF_HAND = {
  shield: ["Shield", "Blacksteel Tower Shield"],
  buckler: ["Buckler", "Ancient Buckler"],
  quiver: ["Quiver", "Broadhead Quiver"],
  focus: ["Focus", "Crystal Focus"],
};
const WEAPON_NAMES = { ...MAIN_HAND, ...OFF_HAND };

const DEFENCES = {
  armour: "Armour",
  evasion: "Evasion",
  es: "Energy shield",
  "armour-evasion": "Armour / evasion",
  "armour-es": "Armour / energy shield",
  "evasion-es": "Evasion / energy shield",
};

const LEVELS = [
  ["Soft", "Hides almost nothing: every flask still shows.", "For your first acts, when any drop can be an upgrade."],
  ["Regular", "Hides the flasks you have outgrown; in maps, the gear no rule singles out.", "For the rest of the campaign."],
  ["Semi-Strict", "Hides the smallest currency shards; in maps, the lowest tiers of rare gear.", "For your first maps: NeverSink’s pick for beginners."],
  ["Strict", "Hides more normal and magic gear, plain charms, more low-tier rares.", "For maps from tier 6."],
  ["Very Strict", "Hides small piles of gold and most gear under the top tiers; in maps, common runes.", "For maps from tier 11. Not for the campaign."],
  ["Uber Strict", "Hides most rare gear, the levelling gear, waystones under tier 14.", "For maps from tier 15."],
  ["Uber Plus Strict", "Hides nearly all gear, most gems, low currency, most piles of gold.", "For fast farming at the very top."],
];

const THEME_NAMES = { "dark-fantasy": "Dark fantasy", "ink-and-vellum": "Ink and vellum", grimoire: "Grimoire" };

// The install guide, one per system: only the third step changes. The folder of the Mac client is
// written nowhere by Grinding Gear Games (searched on 2026-12-23), so the guide gives no path for it.
const FILTER_FOLDERS = {
  windows: ["Windows", "Drop the six files into the folder that opens.", "%userprofile%\\Documents\\My Games\\Path of Exile 2", "The folder didn’t open? Paste this path in the address bar of the file explorer:"],
  linux: ["Linux", "Drop the six files into the folder of the game. With Steam (Proton), Steam Deck included, it is inside your Steam library:", "steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2", "Your Steam library is usually ~/.local/share/Steam, or the drive where you installed the game."],
  mac: ["Mac", "Drop the six files into the folder that opens.", "", "Use the folder button of the game: it opens the right place, so there is no path to look for."],
};
const installSteps = (system) => [
  "Unzip <b>filtersmith-filters.zip</b>: it holds six .filter files, one for each stage of the game.",
  "In the game, open <b>Options &gt; Game &gt; Item Filter</b> and click the folder button.",
  `${FILTER_FOLDERS[system][1]}${system === "linux" ? `<code>${FILTER_FOLDERS.linux[2]}</code>` : ""}<small>${FILTER_FOLDERS[system][3]}</small>${system === "windows" ? `<code>${FILTER_FOLDERS.windows[2]}</code>` : ""}`,
  "Press the reload button, then pick the filter of where you play in the list (<b>filtersmith-1-acts-1-to-3</b> to start).",
];

// The answers of a visitor who hasn't touched anything, and a sample to see the tiles chosen.
const SUGGESTED = { stage: "acts-1-3", classes: [], weapons: [], defences: [], league: "trade", craft: "yes", scrolls: "discreet", shift: 0, theme: "dark-fantasy", items: [] };
const SAMPLE = { ...SUGGESTED, stage: "tier-1-5", classes: ["ranger", "mercenary"], weapons: ["bow", "crossbow", "quiver"], defences: ["evasion", "armour-evasion"], items: [{ rarity: "Rare", base: "Gothic Quarterstaff" }, { rarity: "Currency", base: "Omen of Chance" }] };
