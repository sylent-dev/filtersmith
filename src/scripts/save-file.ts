// A file made in the page, saved as if the player had followed a link to it.

/** How long the browser has to take the file before its address is let go, in milliseconds. */
const KEPT = 60_000;

/** Saves bytes, or a text in UTF-8, under a name, in the folder of the downloads. */
export function saveFile(
  name: string,
  content: string | Uint8Array<ArrayBuffer>,
): void {
  // Neither text nor a type of its own: a browser shows a text instead of saving it, or adds
  // « .txt » to its name. The name says what an archive is.
  const blob = new Blob([content], { type: "application/octet-stream" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), KEPT);
}
