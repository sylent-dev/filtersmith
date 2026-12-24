<!--
  The island of the home page, loaded with `client:load`: it holds the answers of the player, asks
  the questions, shows the live preview and will give the download (roadmap.md, step 10). Astro
  renders it into the HTML with the suggested answers; the ones kept in the browser come once its
  JavaScript runs. Its texts come from src/content/home.json, as props.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import { DEFAULT_PROFILE, type Profile } from "../lib/profile/profile";
  import {
    clearProfile,
    loadProfile,
    saveProfile,
  } from "../lib/profile/storage";
  import LivePreview from "./forge/live-preview.svelte";
  import Questionnaire from "./forge/questionnaire.svelte";
  import type { ForgeTexts } from "./forge/texts";

  interface Props {
    texts: ForgeTexts;
  }

  const { texts }: Props = $props();

  const storageOf = () => localStorage;

  // Never changed in place: each answer makes a new profile.
  let profile = $state.raw<Profile>(DEFAULT_PROFILE);
  /** Whether the island runs: before, a click would be lost. */
  let ready = $state(false);
  /** Whether the answers come from the last visit. */
  let restored = $state(false);
  /** Whether the answers have just been reset: said to a screen reader, the page shows it. */
  let wasReset = $state(false);

  // On a computer, what follows the page is held at the middle of the screen, whatever its height.
  let screenHeight = $state(0);
  let sideHeight = $state(0);
  const sideTop = $derived(
    Math.max(8, Math.round((screenHeight - sideHeight) / 2)),
  );

  onMount(() => {
    ready = true;
    const stored = loadProfile(storageOf);
    if (!stored) return;
    profile = stored;
    restored = true;
  });

  function answer(answers: Partial<Profile>) {
    profile = { ...profile, ...answers };
    wasReset = false;
    saveProfile(storageOf, profile);
  }

  function reset() {
    profile = DEFAULT_PROFILE;
    restored = false;
    wasReset = true;
    clearProfile(storageOf);
  }
</script>

<svelte:window bind:innerHeight={screenHeight} />

<form
  autocomplete="off"
  inert={!ready}
  onsubmit={(event) => event.preventDefault()}
>
  {#if restored}
    <p class="welcome">{texts.welcome}</p>
  {/if}
  <Questionnaire {texts} {profile} onanswer={answer} />
  <button class="reset" type="button" onclick={reset}>{texts.reset}</button>
  <p class="visually-hidden" role="status">{wasReset ? texts.resetDone : ""}</p>
</form>

<aside
  bind:offsetHeight={sideHeight}
  style:--side-top={ready ? `${sideTop}px` : undefined}
>
  <LivePreview {texts} {profile} />
</aside>

<style>
  .welcome {
    margin-top: var(--space-6);
    color: var(--color-accent);
    font-size: var(--size-label);
  }

  .reset {
    display: block;
    margin-top: var(--space-8);
    min-height: var(--height-choice);
    padding-inline: var(--space-4);
    border: 1px solid var(--color-line);
    background: var(--color-background);
    color: var(--color-text);
    font: 600 var(--size-answer) / var(--line-body) var(--font-text);
    cursor: pointer;
    transition: border-color var(--time-hover);
  }

  .reset:hover {
    border-color: var(--color-text);
  }

  aside {
    margin-block: var(--space-12);
  }

  @media (width >= 1000px) {
    form {
      padding-bottom: var(--space-12);
    }

    aside {
      position: sticky;
      top: var(--side-top, var(--space-4));
      margin-top: var(--space-8);
    }
  }
</style>
