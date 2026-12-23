<!--
  The island of the home page, loaded with `client:load`: it holds the answers of the player, asks
  the questions, and will show the live preview and give the download (roadmap.md, step 10). Astro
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
  /** The answers before « Reset to defaults », which « Undo » brings back until the next answer. */
  let beforeReset = $state.raw<Profile | null>(null);

  onMount(() => {
    ready = true;
    const stored = loadProfile(storageOf);
    if (!stored) return;
    profile = stored;
    restored = true;
  });

  function answer(answers: Partial<Profile>) {
    profile = { ...profile, ...answers };
    beforeReset = null;
    saveProfile(storageOf, profile);
  }

  function reset() {
    beforeReset = profile;
    profile = DEFAULT_PROFILE;
    restored = false;
    clearProfile(storageOf);
  }

  function resetOrUndo() {
    if (beforeReset) answer(beforeReset);
    else reset();
  }
</script>

<form
  autocomplete="off"
  inert={!ready}
  onsubmit={(event) => event.preventDefault()}
>
  {#if restored}
    <p class="welcome">{texts.welcome}</p>
  {/if}
  <Questionnaire {texts} {profile} onanswer={answer} />
  <!-- One button for both, so that the keyboard stays on it. -->
  <p class="reset">
    <button type="button" onclick={resetOrUndo}>
      {beforeReset ? texts.reset.undo : texts.reset.reset}
    </button>
    <span role="status">{beforeReset ? texts.reset.done : ""}</span>
  </p>
</form>

<style>
  .welcome {
    margin-top: var(--space-6);
    color: var(--color-accent);
    font-size: var(--size-label);
  }

  .reset {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-block: var(--space-8) var(--space-12);
    color: var(--color-text-weak);
    font-size: var(--size-label);
  }

  .reset button {
    min-height: var(--height-choice);
    padding-inline: var(--space-4);
    border: 1px solid var(--color-line);
    background: var(--color-background);
    color: var(--color-text);
    font: 600 var(--size-answer) / var(--line-body) var(--font-text);
    cursor: pointer;
    transition: border-color var(--time-hover);
  }

  .reset button:hover {
    border-color: var(--color-text);
  }
</style>
