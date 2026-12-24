<!--
  A question: its title, the line that says what the answer does, and the answers. A group for the
  screen readers, named by the title and described by the line.
-->
<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** The name of the question in the page: `weapons`. */
    id: string;
    title: string;
    /** A text, or a snippet when a part of it is drawn apart. */
    hint?: string | Snippet;
    children: Snippet;
  }

  const { id, title, hint, children }: Props = $props();
</script>

<div
  class="question"
  role="group"
  aria-labelledby="{id}-title"
  aria-describedby={hint ? `${id}-hint` : undefined}
>
  <h3 id="{id}-title">{title}</h3>
  {#if hint}
    <p class="hint" id="{id}-hint">
      {#if typeof hint === "string"}{hint}{:else}{@render hint()}{/if}
    </p>
  {/if}
  {@render children()}
</div>

<style>
  /* Over the weapon behind the title of its group, which runs past the title's line. */
  .question {
    position: relative;
    z-index: 1;
    margin-top: var(--space-8);
  }

  h3 {
    font-size: var(--size-question);
    font-weight: 700;
    letter-spacing: var(--tracking-heading);
    line-height: var(--line-heading);
  }

  .hint {
    max-width: var(--width-text);
    margin-top: var(--space-1);
    color: var(--color-text-weak);
    font-size: var(--size-label);
  }
</style>
