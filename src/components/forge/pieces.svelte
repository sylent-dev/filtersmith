<!-- A text and the names that replaced its braces (piecesOf, src/lib/text.ts), which stand out. -->
<script lang="ts">
  import type { Piece } from "../../lib/text";

  const { pieces }: { pieces: readonly Piece[] } = $props();
</script>

{#each pieces as { text, replaced }, index (index)}
  {#if replaced}<b>{text}</b>{:else}{text}{/if}
{/each}

<style>
  b {
    color: var(--color-text);
    font-weight: 600;
    overflow-wrap: anywhere;
  }
</style>
