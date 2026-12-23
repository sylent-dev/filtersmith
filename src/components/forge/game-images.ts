// The images of the game (src/assets/game/, their sources in its NOTICE.md), by the name of their
// file. They are drawn at the size they are shown: Astro serves them as they are.
import type { ImageMetadata } from "astro";

const FILES = import.meta.glob<ImageMetadata>("../../assets/game/*.webp", {
  eager: true,
  import: "default",
});

/** The address of an image: `class-ranger`. It throws for a file that isn't there. */
export function gameImage(name: string): string {
  const image = FILES[`../../assets/game/${name}.webp`];
  if (!image) throw new Error(`No image of the game is named ${name}.`);
  return image.src;
}
