// The questions and their answers (specs.md, The questionnaire); their texts are in texts.js.
const STAGES = [
  { id: "acts-1-3", place: "campaign", file: "filtersmith-1-acts-1-to-3.filter" },
  { id: "acts-4-6", place: "campaign", file: "filtersmith-2-acts-4-to-6.filter" },
  { id: "tier-1-5", place: "maps", file: "filtersmith-3-maps-tier-1-to-5.filter", tier: 4 },
  { id: "tier-6-10", place: "maps", file: "filtersmith-4-maps-tier-6-to-10.filter", tier: 8 },
  { id: "tier-11-14", place: "maps", file: "filtersmith-5-maps-tier-11-to-14.filter", tier: 12 },
  { id: "tier-15-up", place: "maps", file: "filtersmith-6-maps-tier-15-up.filter", tier: 15 },
];

const CLASSES = {
  warrior: [["one-hand-mace", "two-hand-mace", "shield"], "armour"],
  ranger: [["bow", "quiver"], "evasion"],
  witch: [["sceptre", "wand", "staff", "focus"], "es"],
  sorceress: [["wand", "staff", "focus"], "es"],
  mercenary: [["crossbow"], "armour-evasion"],
  monk: [["quarterstaff"], "evasion-es"],
  huntress: [["spear", "buckler"], "evasion"],
  druid: [["staff", "talisman"], "armour-es"],
  shadow: [["dagger", "trap"], "evasion-es"],
  duelist: [["one-hand-sword", "two-hand-sword"], "armour-evasion"],
};

// Each weapon, and a base NeverSink names, drawn on the preview once the weapon is chosen.
const MAIN_HAND = {
  crossbow: "Desolate Crossbow",
  bow: "Cavalry Bow",
  spear: "Akoyan Spear",
  quarterstaff: "Aegis Quarterstaff",
  "one-hand-mace": "Crown Mace",
  "two-hand-mace": "Cultist Greathammer",
  "one-hand-sword": "Commander Sword",
  "two-hand-sword": "Dread Longsword",
  dagger: "Honed Dagger",
  sceptre: "Omen Sceptre",
  wand: "Attuned Wand",
  staff: "Chiming Staff",
  talisman: "Alpha Talisman",
  trap: "Clockwork Trap",
};
const OFF_HAND = {
  shield: "Blacksteel Tower Shield",
  buckler: "Ancient Buckler",
  quiver: "Broadhead Quiver",
  focus: "Crystal Focus",
};
const EXAMPLE_BASES = { ...MAIN_HAND, ...OFF_HAND };

const DEFENCES = ["armour", "evasion", "es", "armour-evasion", "armour-es", "evasion-es"];
const LEVELS = ["Soft", "Regular", "Semi-Strict", "Strict", "Very Strict", "Uber Strict", "Uber Plus Strict", "Pinnacle Strict"];
const THEMES = ["dark-fantasy", "ink-and-vellum", "grimoire"];

// The folder of the filters. The one of the Mac client is written nowhere by Grinding Gear Games
// (searched on 2026-12-23), so the guide gives no path for it.
const SYSTEMS = { windows: "Windows", linux: "Linux", mac: "Mac" };
const FOLDERS = {
  windows: "%userprofile%\\Documents\\My Games\\Path of Exile 2",
  linux: "steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2",
};

// The answers of a visitor who hasn't touched anything, and a sample to see the tiles chosen.
const SUGGESTED = { stage: "acts-1-3", classes: [], weapons: [], defences: [], league: "trade", craft: "yes", ranks: {}, shift: 0, theme: "dark-fantasy", items: [] };
const SAMPLE = { ...SUGGESTED, stage: "tier-1-5", classes: ["ranger", "mercenary"], weapons: ["bow", "crossbow", "quiver"], defences: ["evasion", "armour-evasion"], items: [{ rarity: "Rare", base: "Gothic Quarterstaff" }, { rarity: "Currency", base: "Omen of Chance" }, { rarity: "Unique", base: "Gothic Quarterstaff" }, { rarity: "Normal or magic", base: "Gemini Bow" }] };
// The answers that fill the preview the most: the last maps, a build, more items than it draws.
const FULLEST = { ...SAMPLE, stage: "tier-15-up" };
const GONE = ["Patched Ring", "Patched Amulet", "Patched Belt"].map((base) => ({ rarity: "Rare", base, gone: true }));
