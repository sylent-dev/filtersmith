// The texts of the site are data (src/content/, src/i18n/), without code: a word that depends on
// an answer is written there as a name in braces, « suggested for {stage} ».

/** A text with its names in braces replaced. It throws for a name it isn't given. */
export function fill(
  text: string,
  values: Readonly<Record<string, string>>,
): string {
  return text.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`No value for {${name}}: ${text}`);
    return value;
  });
}
