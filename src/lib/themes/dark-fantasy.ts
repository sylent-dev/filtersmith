// Dark fantasy, the default: old gold, bronze, blood red and verdigris, with thin borders; the
// S tier on white, and only the major currency on a real blood red.
// The colours validated by the owner on the page of the themes (specs.md, The rows).
import type { Theme } from "./theme";

export const darkFantasy: Theme = {
  id: "dark-fantasy",
  rows: {
    topTier: { text: "#8c1712", background: "#ffffff", border: "#c9a45c" },
    majorCurrency: {
      text: "#f0dfb4",
      background: "#4a1a16",
      border: "#c9a45c",
    },
    usefulCurrency: {
      text: "#d9bd82",
      background: "#2b2114",
      border: "#8f7240",
    },
    commonCurrency: {
      text: "#ab9a78",
      background: "#1c1814",
      border: "#4a4030",
    },
    unique: { text: "#cf8a58", background: "#2a170e", border: "#8c4f2b" },
    buildRare: { text: "#d6c78f", background: "#24211a", border: "#857a4e" },
    gear: { text: "#a39a74", background: "#1a1815", border: "#3d392c" },
    craftBase: { text: "#c9cdc6", background: "#20262a", border: "#6f7f86" },
    gem: { text: "#8fb0a6", background: "#14211f", border: "#476b63" },
    waystone: { text: "#c8bba6", background: "#2a2420", border: "#7d6b58" },
    fragment: { text: "#b7a3c2", background: "#1f1626", border: "#6e5480" },
    gold: { text: "#c2a468", background: "#1d1810", border: "#6b5a35" },
    flask: { text: "#a8b39a", background: "#181d17", border: "#4c5a44" },
  },
  gearText: { Normal: "#b8b2a2", Magic: "#8e9cc0", Rare: "#d2bd6a" },
};
