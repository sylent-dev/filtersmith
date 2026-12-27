// The themes the player chooses from, at question 9 of the questionnaire (specs.md, The
// themes). Their names and descriptions are texts of the site (src/content/<language>/home.json),
// not of the logic.
import { darkFantasy } from "./dark-fantasy";
import { grimoire } from "./grimoire";
import { inkAndVellum } from "./ink-and-vellum";
import type { Theme } from "./theme";

/** The three themes, in the order of `THEME_IDS`. */
export const THEMES: readonly Theme[] = [darkFantasy, inkAndVellum, grimoire];

/** The theme of a player who hasn't chosen one. */
export const DEFAULT_THEME: Theme = darkFantasy;
