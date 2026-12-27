// The texts of the island, as src/content/<language>/home.json holds them: a text that is missing
// there, or an answer the texts don't name, fails the check of the types.
import type home from "../../content/en/home.json";

export type ForgeTexts = (typeof home)["forge"];

/** The link to the issues of the repository, in the words of the footer. */
export interface ReportLink {
  readonly href: string;
  readonly label: string;
  /** Said to a screen reader: the link opens in a new tab. */
  readonly newTab: string;
}
