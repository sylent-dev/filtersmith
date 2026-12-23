// The texts of the island, as src/content/home.json holds them: a text that is missing there, or
// an answer the texts don't name, fails the check of the types.
import type home from "../../content/home.json";

export type ForgeTexts = (typeof home)["forge"];
