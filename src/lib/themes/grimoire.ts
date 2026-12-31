// Grimoire: an illuminated manuscript; what has value is drawn on parchment with gold leaf, the
// major currency on a deep red, the common currency and the gear stay in the dark.
// The colours validated by the owner on the page of the themes (specs.md, The rows).
import type { Theme } from "./theme";

export const grimoire: Theme = {
  id: "grimoire",
  rows: {
    topTier: { text: "#7a0f2a", background: "#ffffff", border: "#d09a10" },
    majorCurrency: {
      text: "#f7e6b8",
      background: "#6e1616",
      border: "#d9a520",
    },
    usefulCurrency: {
      text: "#2a1f10",
      background: "#e0cfa0",
      border: "#8a6a2a",
    },
    commonCurrency: {
      text: "#c8b890",
      background: "#2a2418",
      border: "#5a4c30",
    },
    unique: { text: "#5a1e00", background: "#f0c898", border: "#a0501a" },
    buildRare: { text: "#1e2a10", background: "#e6e0a8", border: "#6a7a2a" },
    gear: { text: "#b0a888", background: "#1e1c16", border: "#4a4636" },
    craftBase: { text: "#1a2430", background: "#d8dce0", border: "#4a5a6a" },
    gem: { text: "#0a3028", background: "#c8e8dc", border: "#2a6a5a" },
    waystone: { text: "#2a2018", background: "#d8c8b0", border: "#6a5640" },
    fragment: { text: "#2a1438", background: "#e0d0ec", border: "#6a4a8a" },
    gold: { text: "#3a2800", background: "#f0d888", border: "#a07a10" },
    flask: { text: "#1a2a10", background: "#d8e4c0", border: "#5a7a3a" },
  },
  gearText: { Normal: "#c0b8a0", Magic: "#98a6c4", Rare: "#d8c070" },
};
