<!--
  The title of a group of questions. With a weapon, a unique one of the game lies behind it: the
  scroll brings it in from the right, and its tip lights the letters (src/scripts/title-torch.ts).
-->
<script lang="ts">
  import { whenNear } from "../../scripts/near-screen";
  import { startTitleTorch } from "../../scripts/title-torch";
  import { gameImage } from "./game-images";

  interface Props {
    title: string;
    /** The name of the image of the weapon, without its extension: `blade-fire`. */
    weapon?: string;
  }

  const { title, weapon }: Props = $props();

  let near = $state(false);
  let blade = $state<HTMLElement>();
  let line = $state<HTMLElement>();
</script>

{#if weapon}
  <!-- The heading is watched, not the image, which waits out of sight on the right. -->
  <div
    class="heading"
    {@attach (host) => whenNear(host, () => (near = true))}
    {@attach (host) =>
      blade && line && startTitleTorch({ host, weapon: blade, line })}
  >
    <div class="weapon" aria-hidden="true">
      <img
        bind:this={blade}
        src={near ? gameImage(weapon) : undefined}
        alt=""
        decoding="async"
      />
    </div>
    <h2>
      <!-- Read whole by a screen reader, its letters drawn apart for the light. -->
      <span class="visually-hidden">{title}</span>
      <span class="line" aria-hidden="true" bind:this={line}>
        {#each title.split(" ") as word, index (index)}
          {index > 0 ? " " : ""}<span class="word">
            {#each word as letter, place (place)}<i>{letter}</i>{/each}
          </span>
        {/each}
      </span>
    </h2>
  </div>
{:else}
  <h2>{title}</h2>
{/if}

<style>
  h2 {
    font-size: var(--size-group);
    font-weight: 800;
    letter-spacing: var(--tracking-title);
    line-height: var(--line-title);
    text-transform: uppercase;
  }

  .heading {
    /* How far the weapon starts before the title, and how much of it shows under the letters. */
    --bleed: 20px;
    --dim: 0.4;

    /* The room over and under the line for the weapon, which is higher than it. */
    --room: 130px;

    position: relative;
    isolation: isolate;
  }

  .weapon {
    position: absolute;
    z-index: -1;
    inset: calc(-1 * var(--room)) 0 calc(-1 * var(--room))
      calc(-1 * var(--bleed));

    /* clip, unlike hidden, can't be scrolled to the weapon that waits on the right. */
    overflow: clip;
    pointer-events: none;

    /* Dim under the letters, whole after them, fading out on the right. */
    mask-image:
      linear-gradient(
        90deg,
        transparent,
        rgb(0 0 0 / var(--dim)) var(--bleed),
        rgb(0 0 0 / var(--dim))
          calc(var(--bleed) + var(--title-width, 220px) - 20px),
        #000000 calc(var(--bleed) + var(--title-width, 220px) + 60px)
      ),
      linear-gradient(90deg, #000000 72%, transparent);
    mask-composite: intersect;
  }

  .weapon img {
    position: absolute;
    top: calc(var(--room) + var(--size-group) * var(--line-title) / 2);
    left: var(--bleed);
    width: 145%;
    max-width: 690px;
    opacity: calc(var(--shown, 1) * 0.62);
    filter: brightness(1.2);
    transform: translateY(-50%);
  }

  .line,
  .word,
  i {
    display: inline-block;
  }

  .word {
    white-space: nowrap;
  }

  /* --lit: from the dark to the white; --warm: the light of the torch. Lit until the script runs. */
  i {
    color: color-mix(
      in srgb,
      var(--color-torch) calc(var(--warm, 0) * 100%),
      color-mix(
        in srgb,
        var(--color-text) calc(var(--lit, 1) * 100%),
        var(--color-unlit)
      )
    );
    font-style: normal;
    text-shadow:
      0 0 calc(4px + var(--warm, 0) * 22px)
        color-mix(
          in srgb,
          var(--color-torch-halo) calc(var(--warm, 0) * 85%),
          var(--color-background)
        ),
      0 2px 14px var(--color-background);
  }

  @media (width >= 640px) {
    .heading {
      --bleed: 70px;
    }

    .weapon img {
      width: calc(100% - var(--bleed));
    }
  }
</style>
