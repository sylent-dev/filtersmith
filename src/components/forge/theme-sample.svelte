<!--
  A theme on its card: four drops in its colours, on the ground of the game it is shown with. The
  colours are the ones the filter writes (src/lib/themes/).
-->
<script lang="ts">
  import type { Theme } from "../../lib/themes/theme";
  import { whenNear } from "../../scripts/near-screen";
  import { gameImage } from "./game-images";

  type SampleRow = "majorCurrency" | "unique" | "gem" | "waystone";

  interface Props {
    theme: Theme;
    /** The words of the four drops, by the row of the theme each one is drawn in. */
    drops: Readonly<Record<SampleRow, string>>;
  }

  const { theme, drops }: Props = $props();

  const ROWS = ["majorCurrency", "unique", "gem", "waystone"] as const;

  let near = $state(false);
</script>

<span
  class="ground"
  style:background-image={near
    ? `url("${gameImage(`ground-${theme.id}`)}")`
    : undefined}
  {@attach (element) => whenNear(element, () => (near = true))}
>
  {#each ROWS as row (row)}
    {const { text, background, border } = $derived(theme.rows[row])}
    <span
      class="drop"
      style:color={text}
      style:background-color={background}
      style:border-color={border}
    >
      {drops[row]}
    </span>
  {/each}
</span>

<style>
  .ground {
    display: grid;
    place-items: center;
    align-content: center;
    gap: var(--space-1);
    height: 100%;
    min-height: 128px;
    background-position: center;
    background-size: cover;
  }

  .drop {
    padding: 1px 6px 2px;
    border: 1px solid;
    font-family: var(--font-drop);
    font-size: var(--size-tag);
    font-weight: 500;
    line-height: var(--line-tight);
    white-space: nowrap;
    forced-color-adjust: none;
  }

  @media (width >= 640px) {
    .ground {
      min-height: 150px;
    }

    .drop {
      font-size: var(--size-answer);
    }
  }
</style>
