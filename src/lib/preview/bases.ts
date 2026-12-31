// The base types the preview draws (specs.md, The preview): examples, which stand for the gear of
// the build and for the gear it leaves. The test of the preview reads what each of them is in the
// items of Exiled Exchange 2 (real-bases.ts), and shows it to the filters: a base under the wrong
// weapon or family fails it, and so does one an update of NeverSink's moves to another tier.
import type { Defence, Weapon } from "../profile/profile";

/** A base of NeverSink's best tier for each weapon: the rares a strict filter hides the last. */
export const BEST_WEAPON: Readonly<Record<Weapon, string>> = {
  crossbow: "Desolate Crossbow",
  bow: "Obliterator Bow",
  spear: "Akoyan Spear",
  quarterstaff: "Razor Quarterstaff",
  "one-hand-mace": "Marauding Mace",
  "two-hand-mace": "Massive Greathammer",
  "one-hand-sword": "Dark Blade",
  "two-hand-sword": "Greatsword",
  dagger: "Honed Dagger",
  sceptre: "Omen Sceptre",
  wand: "Withered Wand",
  staff: "Chiming Staff",
  talisman: "Alpha Talisman",
  trap: "Masterwork Trap",
  shield: "Tawhoan Tower Shield",
  buckler: "Desert Buckler",
  quiver: "Primed Quiver",
  focus: "Tasalian Focus",
};

/** The same for each family of armour: a body armour. */
export const BEST_ARMOUR: Readonly<Record<Defence, string>> = {
  armour: "Warlord Cuirass",
  evasion: "Slipstrike Vest",
  "energy-shield": "Vile Robe",
  "armour-evasion": "Death Mail",
  "armour-energy-shield": "Conjurer Mantle",
  "evasion-energy-shield": "Falconer's Jacket",
};

/** A helmet of the best tier for each family: the exceptional base. */
export const BEST_HELMET: Readonly<Record<Defence, string>> = {
  armour: "Imperial Greathelm",
  evasion: "Freebooter Cap",
  "energy-shield": "Ancestral Tiara",
  "armour-evasion": "Gladiatorial Helm",
  "armour-energy-shield": "Cryptic Crown",
  "evasion-energy-shield": "Grinning Mask",
};

/** The currencies: one of the greatest value, one of use every day, and a shard. */
export const TOP_TIER_CURRENCY = "Divine Orb";
export const USEFUL_CURRENCY = "Exalted Orb";
export const SHARD = "Regal Shard";

/** The magic ring: any base NeverSink gives no look of its own. */
export const MAGIC_RING = "Ruby Ring";

/** Weapons of NeverSink's last tier: ordinary gear, the first of them the build doesn't use. */
export const ORDINARY_WEAPONS: readonly (readonly [Weapon, string])[] = [
  ["dagger", "Mail Breaker"],
  ["one-hand-mace", "Lumen Mace"],
  ["spear", "Striking Spear"],
  ["bow", "Cavalry Bow"],
  ["quarterstaff", "Smooth Quarterstaff"],
  ["talisman", "Roaring Talisman"],
];

/** A body armour of the last tier for each family, for a build that names no weapon. */
export const ORDINARY_ARMOUR: Readonly<Record<Defence, string>> = {
  armour: "Glorious Plate",
  evasion: "Strider Vest",
  "energy-shield": "Havoc Raiment",
  "armour-evasion": "Lamellar Mail",
  "armour-energy-shield": "Gilded Vestments",
  "evasion-energy-shield": "Monastic Garb",
};
