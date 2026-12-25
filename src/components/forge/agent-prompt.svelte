<!--
  The prompt for an AI agent that installs the filters (specs.md, The prompt for an AI agent): a
  card of the install guide, which shows its first lines. One click anywhere on them copies it
  whole, and the rest unfolds in place.
-->
<script lang="ts">
  import { SETTINGS } from "../../lib/game-folder";
  import { FOLDERS } from "../../lib/install";
  import { PACK_ARCHIVE } from "../../lib/profile/stages";
  import { fill } from "../../lib/text";
  import type { ForgeTexts } from "./texts";

  interface Props {
    texts: ForgeTexts["install"]["agent"];
    /** What the button says for a moment, once pressed. */
    said: string | undefined;
    /** Copies the prompt, which `shown` holds. */
    oncopy: (prompt: string, shown: HTMLElement) => void;
  }

  const { texts, said, oncopy }: Props = $props();

  const prompt = $derived(
    fill(texts.prompt.join("\n"), {
      archive: PACK_ARCHIVE,
      settings: SETTINGS,
      linux: FOLDERS.linux!.path,
    }),
  );

  let shown: HTMLElement;
  let isWhole = $state(false);
</script>

<div class="card">
  <h3>{texts.title}</h3>
  <!-- The button covers the text without holding it, so that a screen reader reads the prompt. -->
  <div class="prompt">
    <p class={["text", { whole: isWhole }]} bind:this={shown}>{prompt}</p>
    <button type="button" class="copy" onclick={() => oncopy(prompt, shown)}>
      <span>{said ?? texts.copy}</span>
    </button>
  </div>
  <div class="foot">
    <p>{texts.first}</p>
    <button type="button" class="more" onclick={() => (isWhole = !isWhole)}>
      {isWhole ? texts.less : texts.more}
    </button>
  </div>
</div>

<style>
  /* On a computer alone: a phone has no agent, nor the game. Over the weapon behind the title. */
  .card {
    display: none;
    position: relative;
    z-index: 1;
    max-width: 540px;
    margin-top: var(--space-8);
  }

  @media (width >= 1000px) {
    .card {
      display: block;
    }
  }

  h3 {
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-bottom: 0;
    background: var(--color-surface);
    font: 700 var(--size-answer) / var(--line-heading) var(--font-text);
  }

  .prompt {
    position: relative;
    border: 1px solid var(--color-border);
    background: var(--color-background);
    transition: border-color var(--time-hover);
  }

  @media (hover: hover) {
    .prompt:hover {
      border-color: var(--color-accent);
    }
  }

  /* Its first lines, which fade; the room of the button on their right. */
  .text {
    overflow: hidden;
    max-height: 104px;
    padding: var(--space-3) 130px var(--space-3) var(--space-4);
    color: var(--color-text-soft);
    font: 500 var(--size-small) / var(--line-body) var(--font-code);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    mask-image: linear-gradient(#000000 35%, transparent);
  }

  .whole {
    max-height: none;
    mask-image: none;
  }

  /* Over the whole text, its words in the corner. */
  .copy {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: start;
    justify-content: end;
    padding: var(--space-3);
    border: 0;
    background: none;
    cursor: pointer;
  }

  .copy span {
    padding: var(--space-2) var(--space-3);
    background: var(--color-surface);
    color: var(--color-text);
    font: 700 var(--size-small) / var(--line-tight) var(--font-text);
  }

  .foot {
    display: flex;
    justify-content: space-between;
    gap: var(--space-4);
    align-items: center;
    color: var(--color-text-weak);
    font-size: var(--size-label);
  }

  .more {
    min-height: var(--height-choice);
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-accent);
    font: 600 var(--size-small) / var(--line-heading) var(--font-text);
    white-space: nowrap;
    cursor: pointer;
    transition: color var(--time-hover);
  }

  .more:focus-visible {
    color: var(--color-text);
  }

  @media (hover: hover) {
    .more:hover {
      color: var(--color-text);
    }
  }
</style>
