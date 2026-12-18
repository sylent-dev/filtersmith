<!--
  The island of the home page, loaded with `client:load`: it will hold the questionnaire, the live
  preview and the download (roadmap.md). For now a placeholder that proves the setup: Astro renders
  the `waiting` text into the HTML, and the island replaces it with the `ready` text once its
  JavaScript runs in the browser. Its texts come from src/content/home.json, as props.
-->
<script lang="ts">
  import { onMount } from "svelte";

  interface Props {
    /** Shown in the HTML, until the island runs. */
    waiting: string;
    /** Shown once the island runs in the browser. */
    ready: string;
  }

  const { waiting, ready }: Props = $props();

  let hydrated = $state(false);

  onMount(() => {
    hydrated = true;
  });
</script>

<p class="forge" data-hydrated={hydrated}>{hydrated ? ready : waiting}</p>

<style>
  .forge {
    margin: var(--space-8) 0 0;
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
  }
</style>
