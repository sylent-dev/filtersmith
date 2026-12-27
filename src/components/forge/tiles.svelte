<!--
  Answers as cards, each with an image over its name, one or several to choose. The native field
  stays, hidden from the eye alone. What is chosen is told by its outline and, never by the colour
  alone, by its name in bold on a full plate.
-->
<script lang="ts" generics="Answer extends string">
  import type { Snippet } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { fly } from "svelte/transition";

  interface Props {
    /** What the cards show, which decides of their height: `gear` for an item of the game. */
    kind: "portraits" | "stages" | "gear" | "themes";
    /** `radio` for one answer, `checkbox` for several. */
    type: "radio" | "checkbox";
    /** The name of the question, shared by its fields. */
    name: string;
    answers: readonly Answer[];
    labels: Readonly<Record<Answer, string>>;
    /** A second line under each name, which comes up when it changes. */
    details?: Readonly<Record<Answer, string>>;
    chosen: readonly Answer[];
    /** How many cards on a line, from 640 px wide and on a phone. */
    columns: number;
    phoneColumns: number;
    /** What the card of an answer shows over its name. */
    art: Snippet<[Answer]>;
    onchoose: (answer: Answer, chosen: boolean) => void;
  }

  const {
    kind,
    type,
    name,
    answers,
    labels,
    details,
    chosen,
    columns,
    phoneColumns,
    art,
    onchoose,
  }: Props = $props();
</script>

<div
  class={["tiles", kind]}
  style:--columns={columns}
  style:--phone-columns={phoneColumns}
>
  {#each answers as answer (answer)}
    <label>
      <input
        class="covering-field"
        {type}
        {name}
        value={answer}
        checked={chosen.includes(answer)}
        onchange={({ currentTarget }) =>
          onchoose(answer, currentTarget.checked)}
      />
      <!-- Seen only: the name under it says the same. -->
      <span class="art" aria-hidden="true">{@render art(answer)}</span>
      <span class="name">
        <span>
          {labels[answer]}
          {#if details}
            {#key details[answer]}
              <small
                data-one-line
                in:fly={{
                  y: 5,
                  duration: prefersReducedMotion.current ? 0 : 260,
                }}
              >
                {details[answer]}
              </small>
            {/key}
          {/if}
        </span>
      </span>
    </label>
  {/each}
</div>

<style>
  /* `--lit` and `--dim` are how the image of a kind is drawn, and once another answer is given. */
  .tiles {
    --lit: none;
    --dim: saturate(0.55) brightness(0.78);

    display: grid;
    grid-template-columns: repeat(var(--phone-columns), minmax(0, 1fr));
    gap: var(--space-2);
    margin-top: var(--space-3);
  }

  label {
    --shade: var(--lit);

    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    text-align: center;
    cursor: pointer;
    transition:
      border-color var(--time-hover),
      box-shadow var(--time-hover);
  }

  .art {
    position: relative;
    display: block;
    flex: 1;
    overflow: hidden;
  }

  .art :global(img) {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: var(--shade);
    transition:
      transform 0.45s var(--ease-draw),
      filter var(--time-hover);
  }

  .name {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 35px;
    padding: var(--space-1) 2px;
    background: var(--color-band);
    font-size: var(--size-tile);
    font-weight: 600;
    line-height: var(--line-title);
  }

  .name > span {
    transform: translateY(var(--nudge-tile));
  }

  /* Under a mouse alone: a finger would leave the answer it has just taken off lit. */
  @media (hover: hover) {
    label:hover {
      border-color: var(--color-text);
    }

    label:hover .art :global(img) {
      transform: scale(1.06);
    }
  }

  label:has(:checked) {
    z-index: 1;
    border-color: var(--color-accent);
    box-shadow:
      0 0 0 1px var(--color-accent),
      0 0 20px var(--color-glow);
  }

  label:has(:focus-visible) {
    outline: 2px solid var(--color-focus);
    outline-offset: 3px;
  }

  /* The items of the game, on a dark ground. */
  .gear,
  .stages label:has(:global(.waystone)) {
    --lit: brightness(1.3) drop-shadow(0 3px 5px #000000cc);
  }

  /* Once an answer is given, the others step back, so that the chosen ones stand out. */
  .tiles:has(:checked) label:not(:has(:checked)) {
    --shade: var(--dim);
  }

  @media (hover: hover) {
    .tiles:has(:checked) label:hover {
      --shade: var(--lit);
    }
  }

  .portraits .art {
    aspect-ratio: 1;
  }

  .gear .art,
  .stages .art {
    display: grid;
    place-items: center;
    background: radial-gradient(
      circle at 50% 45%,
      var(--color-tile-light),
      var(--color-surface) 75%
    );
  }

  .gear {
    --dim: saturate(0.7);
  }

  .gear .art {
    height: 92px;
    padding: var(--space-2);
  }

  .gear .art :global(img) {
    height: 76px;
    object-fit: contain;
  }

  /* An act fills its card; a waystone lies on its ground. */
  .stages .art {
    flex: none;
    height: 72px;
  }

  .stages :global(.waystone img) {
    height: 60px;
    object-fit: contain;
  }

  /* To the edges of the card: the longest level takes all of it on the smallest phones. */
  .stages .name {
    flex: 1;
    padding: 7px 0;
  }

  small {
    display: block;
    margin-top: 3px;
    color: var(--color-accent);
    font-size: var(--size-tile);
    font-weight: 700;
    letter-spacing: -0.035em;
  }

  label:has(:checked) small {
    color: inherit;
  }

  /* A theme is drawn by its sample, without an image. */
  .themes {
    --dim: brightness(0.86);
  }

  .themes .art {
    filter: var(--shade);
  }

  .gear .name {
    letter-spacing: -0.035em;
  }

  .themes .name {
    font-size: var(--size-tag);
    text-transform: uppercase;
  }

  label:has(:checked) .name {
    background: var(--color-accent);
    color: var(--color-on-accent);
    font-weight: 800;
  }

  /* The longest name, « Quarterstaff », doesn't fit a quarter of the narrowest screens. */
  @media (width < 350px) {
    .gear {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (width >= 640px) {
    .tiles {
      grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
    }

    .gear .name {
      letter-spacing: normal;
    }

    .themes .name {
      font-size: var(--size-tile);
    }
  }

  @media (width >= 1000px) {
    .gear .art {
      height: 112px;
    }

    .gear .art :global(img) {
      height: 96px;
    }
  }

  /* The high contrast of the system takes the grounds away, and they tell what is chosen. */
  @media (forced-colors: active) {
    label:has(:checked) .name {
      background: highlight;
      color: highlighttext;
      forced-color-adjust: none;
    }
  }
</style>
