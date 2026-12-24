// The states of the page (specs.md, Home page, Its states), one name each for the list of the viewer:
// the answers they start from, what happened (`moment`), and where to look (`at`).
const TWENTY = ["Gemini Bow", "Obliterator Bow", "Warmonger Bow", "Gothic Quarterstaff", "Aegis Quarterstaff", "Siege Crossbow", "Desolate Crossbow", "Attuned Wand", "Omen Sceptre", "Chiming Staff", "Divine Crown", "Armoured Vest", "Sapphire Ring", "Ruby Ring", "Gold Ring", "Stellar Amulet", "Solar Amulet", "Heavy Belt", "Time-Lost Ruby", "Omen of Chance"]
  .map((base) => ({ rarity: base.startsWith("Omen of") ? "Currency" : "Rare", base }));
const refusal = (refused) => ({ label: `Item refused: ${refused}`, moment: { refused }, at: ".fs-paste-zone" });
const inFolder = (label, folder) => ({ label: `Windows, Chrome or Edge: ${label}`, moment: { folder }, at: "#install" });
const STATES = {
  folder: inFolder("install in the game folder", "ready"),
  folderDone: inFolder("installed", "done"),
  folderWrong: inFolder("another folder picked", "wrong"),
  folderFailed: inFolder("the folder refuses the files", "failed"),
  folderKnown: inFolder("back later, to update", "known"),
  legal: { label: "The legal notice (the other page)", moment: { legal: true } },
  notFound: { label: "The not-found page", moment: { notFound: true } },
  first: { label: "First visit", answers: () => SUGGESTED },
  answers: { label: "Answers given" },
  welcome: { label: "Welcome back", moment: { welcome: true }, at: ".fs-welcome" },
  level: { label: "Loot level changed by hand", answers: () => ({ ...SAMPLE, shift: 1 }), at: "#level" },
  notItem: refusal("notItem"),
  language: refusal("language"),
  gem: refusal("gem"),
  tier: refusal("tier"),
  unknown: refusal("unknown"),
  twice: refusal("twice"),
  names: refusal("names"),
  gone: { label: "An item whose base is gone", answers: () => ({ ...SAMPLE, items: [GONE[0], ...SAMPLE.items] }), at: ".fs-paste-zone" },
  full: { label: "20 items", answers: () => ({ ...SAMPLE, items: TWENTY }), at: ".fs-paste-zone" },
  building: { label: "Building the files", answers: () => FULLEST, moment: { download: "building" }, at: "#download" },
  done: { label: "Downloaded", answers: () => FULLEST, moment: { download: "done" }, at: "#download" },
  alone: { label: "Downloaded, one filter alone", answers: () => FULLEST, moment: { download: "done", alone: true }, at: "#install" },
  leftOut: { label: "Downloaded, names left out", answers: () => ({ ...FULLEST, items: [...GONE, ...FULLEST.items] }), moment: { download: "done", leftOut: true }, at: "#download" },
  notLoaded: { label: "Base files not loaded", answers: () => FULLEST, moment: { download: "notLoaded" }, at: "#download" },
  notBuilt: { label: "A file not built (a bug)", answers: () => FULLEST, moment: { download: "notBuilt" }, at: "#download" },
  noScript: { label: "JavaScript off or failed", moment: { noScript: true }, at: ".fs-no-script" },
};
const stateOf = (name) => ({ answers: structuredClone((STATES[name].answers ?? (() => SAMPLE))()), moment: { ...STATES[name].moment } });
const showMoment = (name) => { const reason = STATES[name].moment?.refused; if (reason) refuse(reason); };
