<!--
  The live preview (specs.md, The preview): example drops, drawn with the colours and the sizes the
  filter of the stage writes, on the ground of the game of the theme. What is shown or hidden comes
  from src/lib/preview/, which its test holds against the real filters.
-->
<script lang="ts">
  import type { NamesOf } from "../../lib/items/names";
  import { previewOf, type Drop } from "../../lib/preview/drops";
  import { themeOf, type Profile } from "../../lib/profile/profile";
  import { lootLevelOf } from "../../lib/profile/stages";
  import { fill } from "../../lib/text";
  import { whenNear } from "../../scripts/near-screen";
  import { gameImage } from "./game-images";
  import type { ForgeTexts } from "./texts";

  interface Props {
    texts: ForgeTexts;
    profile: Profile;
    /** The names of the drops in the language of the page. */
    namesOf: NamesOf;
  }

  const { texts, profile, namesOf }: Props = $props();

  const theme = $derived(themeOf(profile));
  const preview = $derived(previewOf(profile, namesOf));
  const level = $derived(lootLevelOf(profile.stage, profile.lootShift));

  let near = $state(false);
</script>

<!-- `more`: how many other items the last one drawn stands for. -->
{#snippet label(drop: Drop, more = 0)}
  {const note = $derived(drop.note && texts.preview.notes[drop.note])}
  <li class={{ hidden: drop.hidden, counted: more > 0 }}>
    <span
      class="label"
      style:--text={drop.text}
      style:--back={drop.background}
      style:--line={drop.border ?? "transparent"}
      style:--size={drop.size}
      style:--letters={drop.name.length + (note?.length ?? 0)}
    >
      {drop.name}
      {#if note}<small>{note}</small>{/if}
    </span>
    {#if drop.hidden}<span class="said">{texts.preview.hidden}</span>{/if}
    {#if more > 0}
      <span class="said">
        {more === 1
          ? texts.preview.oneMoreItem
          : fill(texts.preview.moreItems, { count: `${more}` })}
      </span>
    {/if}
  </li>
{/snippet}

<section
  aria-labelledby="preview-title"
  style:--ground={near
    ? `url("${gameImage(`ground-${theme.id}`)}")`
    : undefined}
  {@attach (element) => whenNear(element, () => (near = true))}
>
  <h2 id="preview-title">
    {texts.preview.title}
    <span>
      {texts.stage.answers[profile.stage]} · {texts.lootLevel.levels[level]
        .name}
    </span>
  </h2>
  <ul>
    {#each preview.items as drop, index (drop.id)}
      {const isLast = $derived(index === preview.items.length - 1)}
      {@render label(drop, isLast ? preview.moreItems : 0)}
    {/each}
    {#each preview.examples as drop (drop.id)}{@render label(drop)}{/each}
  </ul>
  <p>{texts.preview.legend}</p>
</section>

<style>
  /* The ground and the border fade into the page at the top, so that the title stands out. */
  section {
    --black: 55px;
    --fade: 122px;
    --veil: color-mix(in srgb, var(--color-background) 30%, transparent);

    margin-block: var(--space-12) var(--space-3);
    padding: var(--space-4);
    border: 1px solid;
    border-image: linear-gradient(
        transparent var(--black),
        var(--color-border) var(--fade)
      )
      1;
    background:
      linear-gradient(
        var(--color-background) var(--black),
        var(--veil) var(--fade),
        var(--veil) 78%,
        color-mix(in srgb, var(--color-background) 80%, transparent)
      ),
      var(--ground, none) center / cover;
    background-origin: border-box;
  }

  h2 {
    font-size: var(--size-action);
    font-weight: 700;
    letter-spacing: normal;
    line-height: var(--line-heading);
    text-align: center;
    text-transform: none;
  }

  h2 span {
    display: block;
    font-size: var(--size-answer);
    font-weight: 400;
  }

  ul {
    display: grid;
    gap: var(--space-2);
    justify-items: center;
    margin: 0;
    padding: var(--space-5) 0;
    list-style: none;
    container-type: inline-size;
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    max-width: 100%;
  }

  /* The size of the filter at the scale of the page; the longest names shrink rather than leave
     the preview, with the word beside them (`--beside`). */
  .label {
    --beside: 0px;

    padding: 0.08em 0.5em 0.16em;
    border: 1.5px solid var(--line);
    background: var(--back);
    color: var(--text);
    font-family: var(--font-drop);
    font-size: min(
      calc(var(--size) * var(--drop-scale) * 1px),
      calc((100cqi - var(--beside)) / (var(--letters) * 0.56 + 1))
    );
    font-weight: 500;
    line-height: var(--line-title);
    white-space: nowrap;
    forced-color-adjust: none;
  }

  small {
    font-size: 0.78em;
    opacity: 0.85;
  }

  .hidden .label {
    /* The gap, then « hidden ». */
    --beside: calc(var(--space-2) + 3.6 * var(--size-caption));

    border: 1.5px dashed var(--color-hidden-line);
    background: color-mix(in srgb, var(--color-background) 60%, transparent);
    color: var(--color-hidden);
  }

  /* The count goes under a name too long for both: beside it, it would shrink the name until
     nobody could read it. */
  .counted {
    flex-wrap: wrap;
    justify-content: center;
    row-gap: 0;
  }

  .said {
    color: var(--color-hidden);
    font-size: var(--size-caption);
    text-shadow: 0 0 4px var(--color-background);
    white-space: nowrap;
  }

  p {
    color: var(--color-text-soft);
    font-size: var(--size-caption);
    text-align: center;
    text-shadow: 0 0 4px var(--color-background);
    text-wrap: balance;
  }

  /* The download button is its lower edge. */
  @media (width >= 1000px) {
    section {
      margin-block: 0;
      border-bottom: 0;
    }
  }

  /* A laptop: the preview stays whole on the screen while the questions scroll. */
  @media (width >= 1000px) and (height <= 800px) {
    section {
      padding-block: var(--space-2);
    }

    ul {
      gap: var(--space-1);
      padding-block: var(--space-2);
    }
  }
</style>
