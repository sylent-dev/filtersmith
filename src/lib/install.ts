// Where the player puts the filter (specs.md, Player install text): the steps of the guide, and
// what depends on the system of their computer.
import type { Choice } from "./download";

export const SYSTEMS = ["windows", "linux", "mac"] as const;
export type System = (typeof SYSTEMS)[number];

const STEPS = ["unzip", "open", "drop", "pick"] as const;
export type Step = (typeof STEPS)[number];

/** The steps of the guide, in order, for what was downloaded: one filter alone has no archive. */
export function stepsOf(choice: Choice): readonly Step[] {
  return choice === "pack" ? STEPS : STEPS.filter((step) => step !== "unzip");
}

/** A path to copy, and the step that needs it. */
export interface FolderPath {
  readonly step: Step;
  readonly path: string;
}

/**
 * The folder of the filters. None is given for the Mac: Grinding Gear Games writes it nowhere
 * (docs/external-services.md).
 */
export const FOLDERS: Readonly<Record<System, FolderPath | undefined>> = {
  windows: {
    step: "drop",
    path: String.raw`%userprofile%\Documents\My Games\Path of Exile 2`,
  },
  linux: {
    step: "open",
    path: "steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2",
  },
  mac: undefined,
};

/**
 * The system the guide shows first, from the user agent of the browser. A phone, which has no
 * folder for the game, gets the guide of the most players, as does a system that isn't known.
 */
export function systemOf(userAgent: string): System {
  // « like Mac OS X » is an iPhone; an Android phone names Linux too.
  if (/Macintosh/.test(userAgent)) return "mac";
  if (/Linux/.test(userAgent) && !/Android/.test(userAgent)) return "linux";
  return "windows";
}

/**
 * Whether the browser may write in the folder of the game: on Windows alone. Chromium refuses the
 * folders where Steam is on Linux and where a Mac keeps the settings of its programs
 * (docs/external-services.md); a phone has no folder for the game.
 */
export function mayWriteOn(userAgent: string): boolean {
  return /Windows NT/.test(userAgent);
}

/** The path cut after each of its folders, where a narrow screen may break the line. */
export function foldersIn(path: string): string[] {
  return path.match(/[^\\/]+[\\/]?/g) ?? [];
}
