// Ink and vellum: sepia and bone; the major currency alone on a light vellum, the rest in ink.
// The colours validated by the owner on the page of the themes (specs.md, The rows).
import type { Theme } from "./theme";

export const inkAndVellum: Theme = {
  id: "ink-and-vellum",
  rows: {
    majorCurrency: {
      text: "#1d1712",
      background: "#e6d8b8",
      border: "#6b4a2b",
    },
    usefulCurrency: {
      text: "#e9dcc0",
      background: "#2a241c",
      border: "#a08a64",
    },
    commonCurrency: {
      text: "#b5a88e",
      background: "#1c1915",
      border: "#4d4537",
    },
    unique: { text: "#e0a670", background: "#2b1c12", border: "#9a6a42" },
    buildRare: { text: "#ede1b8", background: "#26231a", border: "#9e9466" },
    gear: { text: "#aaa190", background: "#1a1816", border: "#403b33" },
    craftBase: { text: "#d8d4c8", background: "#22221f", border: "#7d7a70" },
    gem: { text: "#9cc2b5", background: "#16211e", border: "#557a6e" },
    waystone: { text: "#d2c3a8", background: "#29231c", border: "#7f6d55" },
    fragment: { text: "#c3b0cc", background: "#211b25", border: "#75628a" },
    gold: { text: "#d6b46a", background: "#221c10", border: "#806637" },
    flask: { text: "#b0bb9c", background: "#1a1d16", border: "#55604a" },
  },
  gearText: { Normal: "#c4bba8", Magic: "#9aa8c8", Rare: "#dcc87a" },
};
