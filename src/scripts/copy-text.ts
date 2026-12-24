/**
 * Copies a text. A browser may refuse its clipboard: the element that shows the text is then
 * selected, for the player to copy it by hand. It says whether the text is copied.
 */
export async function copyText(
  text: string,
  shown: HTMLElement,
): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    getSelection()?.selectAllChildren(shown);
    return false;
  }
}
