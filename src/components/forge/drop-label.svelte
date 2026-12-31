<!--
  The label of a drop as the filter draws it on the ground: its colours and its size, at the scale of
  the page (`--scale`). A name too long for what holds it, a container, shrinks rather than leave it,
  with what stands beside it (`--beside`); with a `--room` of its own, it doesn't.
-->
<script lang="ts">
  import type { Drop } from "../../lib/preview/drops";

  interface Props {
    drop: Drop;
    /** What is said after the name, smaller. */
    note?: string;
  }

  const { drop, note }: Props = $props();
</script>

<span
  class={["label", { hidden: drop.hidden }]}
  style:--text={drop.text}
  style:--back={drop.background}
  style:--line={drop.border ?? "transparent"}
  style:--size={drop.size}
  style:--letters={drop.name.length + (note?.length ?? 0)}
>
  {drop.name}
  {#if note}<small>{note}</small>{/if}
</span>

<style>
  .label {
    padding: 0.08em 0.5em 0.16em;
    border: 1.5px solid var(--line);
    background: var(--back);
    color: var(--text);
    font-family: var(--font-drop);
    font-size: min(
      calc(var(--size) * var(--scale) * 1px),
      calc(
        (var(--room, 100cqi) - var(--beside, 0px)) / (var(--letters) * 0.56 + 1)
      )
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

  .hidden {
    border: 1.5px dashed var(--color-hidden-line);
    background: color-mix(in srgb, var(--color-background) 60%, transparent);
    color: var(--color-hidden);
  }
</style>
