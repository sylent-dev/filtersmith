// What the page compares: the looks of the S and A tiers, the six currencies, their four levels.
const THEME_NAMES = {
  "dark-fantasy": { en: "Dark fantasy", fr: "Dark fantasy" },
  "ink-and-vellum": { en: "Ink and vellum", fr: "Encre et vélin" },
  grimoire: { en: "Grimoire", fr: "Grimoire" },
};
const WHITE = "#ffffff";

/** The proposals for the S tier, 1 to 4: always white, the text and the border of the theme. */
const S_LOOKS = {
  1: { en: "Ink, border of the theme", fr: "Encre, bordure du thème" },
  2: { en: "Strong colour, text and border", fr: "Couleur forte, texte et bordure" },
  3: { en: "Strong colour, border of the theme", fr: "Couleur forte, bordure du thème" },
  4: { en: "Ink, no border: a white slab", fr: "Encre, sans bordure : une dalle blanche" },
};
const S_INKS = {
  "dark-fantasy": { ink: "#1c100c", strong: "#8c1712", line: "#c9a45c" },
  "ink-and-vellum": { ink: "#1d1712", strong: "#8a4a14", line: "#a0703c" },
  grimoire: { ink: "#2a0a0a", strong: "#7a0f2a", line: "#d09a10" },
};
const sLook = (theme, number) => {
  const { ink, strong, line } = S_INKS[theme];
  return {
    text: number === "1" || number === "4" ? ink : strong,
    background: WHITE,
    border: { 1: line, 2: strong, 3: line, 4: WHITE }[number],
  };
};

/** The A tier beside it, 5 to 7. In dark fantasy it is blood red already: nothing changes there. */
const A_LOOKS = {
  5: { en: "As today", fr: "Comme aujourd’hui" },
  6: { en: "Darker parchment", fr: "Parchemin plus sombre" },
  7: { en: "Strong ground, light text", fr: "Fond fort, texte clair" },
};
const A_CHANGED = {
  "ink-and-vellum": {
    6: { text: "#1d1712", background: "#cdb98f", border: "#6b4a2b" },
    7: { text: "#f3e6c8", background: "#6b4426", border: "#d0a878" },
  },
  grimoire: {
    6: { text: "#3a0a0a", background: "#d2b46e", border: "#8a6208" },
    7: { text: "#f7e6b8", background: "#6e1616", border: "#d9a520" },
  },
};
const aLook = (theme, number) => A_CHANGED[theme]?.[number] ?? FILTER_THEMES[theme].rows.majorCurrency;

/** The six currencies, in the order of the question; their names are those of the game. */
const ITEMS = [
  { key: "scroll", image: "scroll-of-wisdom", en: "Scroll of Wisdom", fr: "Parchemin de sagesse", forEn: "Identifies an item", forFr: "Identifie un objet" },
  { key: "etcher", image: "arcanists-etcher", en: "Arcanist’s Etcher", fr: "Gravelet de l’arcaniste", forEn: "Quality of wands, staves, sceptres", forFr: "Qualité des baguettes, bâtons, sceptres" },
  { key: "scrap", image: "armourers-scrap", en: "Armourer’s Scrap", fr: "Ferraille d’armurier", forEn: "Quality of armour", forFr: "Qualité des armures" },
  { key: "whetstone", image: "blacksmiths-whetstone", en: "Blacksmith’s Whetstone", fr: "Pierre à aiguiser de forgeron", forEn: "Quality of martial weapons", forFr: "Qualité des armes martiales" },
  { key: "bauble", image: "glassblowers-bauble", en: "Glassblower’s Bauble", fr: "Bulle de souffleur de verre", forEn: "Quality of flasks", forFr: "Qualité des flacons" },
  { key: "prism", image: "gemcutters-prism", en: "Gemcutter’s Prism", fr: "Prisme de lapidaire", forEn: "Quality of gems", forFr: "Qualité des gemmes" },
];
const LEVELS = { en: ["Hidden", "Discreet", "Shown", "Imposing"], fr: ["Masqué", "Discret", "Affiché", "Imposant"] };

/** The level suggested for each of the seven loot levels, until the player moves the control. */
const STRICTNESS = ["Soft", "Regular", "Semi-Strict", "Strict", "Very Strict", "Uber Strict", "Uber Plus Strict"];
const SUGGESTIONS = { scroll: [2, 2, 1, 1, 1, 1, 1], quality: [2, 2, 2, 2, 1, 1, 1] };
const suggestedFor = (key, strictness) => (key === "scroll" ? SUGGESTIONS.scroll : SUGGESTIONS.quality)[strictness];

/** What the filter writes at each level: the row of the theme, the size, the border. */
const levelLook = (theme, level) => {
  const { commonCurrency, usefulCurrency } = FILTER_THEMES[theme].rows;
  return [
    { ...commonCurrency, size: 26, hidden: true },
    { ...commonCurrency, size: 26, border: "transparent" },
    { ...commonCurrency, size: 32 },
    { ...usefulCurrency, size: 40 },
  ][level];
};

const TEXTS = {
  en: {
    title: "Scrolls and quality", hint: "Choose how each one shows on the ground. Until you do, it follows the loot level of each filter.",
    suggested: "Suggested", reset: "Back to the suggestions", preview: "Preview", hidden: "hidden",
    s: ["Divine Orb", "Omen of Light"], a: "Greater Chaos Orb", c: "Exalted Orb", unique: "Heavy Belt", d: "Regal Shard",
  },
  fr: {
    title: "Parchemins et qualité", hint: "Choisis comment chacun s’affiche au sol. Tant que tu n’y touches pas, il suit le niveau de loot de chaque filtre.",
    suggested: "Suggéré", reset: "Revenir aux suggestions", preview: "Aperçu", hidden: "masqué",
    s: ["Orbe divin", "Présage de Lumière"], a: "Orbe du chaos supérieur", c: "Orbe exalté", unique: "Ceinture lourde", d: "Éclat royal",
  },
};
