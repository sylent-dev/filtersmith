<!--
  The island of the home page, loaded with `client:load`: it holds the answers of the player, asks
  the questions, takes the items the player pastes, shows the live preview, gives the download and
  says how to install it. Astro renders it into the HTML with the suggested answers; the ones kept
  in the browser come once its JavaScript runs. Its texts come from
  src/content/<language>/home.json, as props.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import type { Choice } from "../lib/download";
  import { loadBaseTable, type BaseTable } from "../lib/items/bases";
  import { namesAmong, namesIn } from "../lib/items/names";
  import type { Lang } from "../lib/i18n";
  import { DEFAULT_PROFILE, type Profile } from "../lib/profile/profile";
  import {
    clearProfile,
    loadProfile,
    saveProfile,
  } from "../lib/profile/storage";
  import { readInTable } from "../lib/rules/items";
  import Download from "./forge/download.svelte";
  import InstallGuide from "./forge/install-guide.svelte";
  import LivePreview from "./forge/live-preview.svelte";
  import Questionnaire from "./forge/questionnaire.svelte";
  import type { ForgeTexts, ReportLink } from "./forge/texts";
  import YourItems from "./forge/your-items.svelte";

  interface Props {
    texts: ForgeTexts;
    report: ReportLink;
    lang: Lang;
    /** The names of the examples of the preview in this language, by their English base. */
    exampleNames: Readonly<Record<string, string>>;
  }

  const { texts, report, lang, exampleNames }: Props = $props();

  const storageOf = () => localStorage;

  // Never changed in place: each answer makes a new profile.
  let profile = $state.raw<Profile>(DEFAULT_PROFILE);
  /** Whether the island runs: before, a click would be lost. */
  let ready = $state(false);
  /** Whether the answers come from the last visit. */
  let restored = $state(false);
  /** Whether the answers have just been reset: said to a screen reader, the page shows it. */
  let wasReset = $state(false);
  /** How many times they were reset: each one is said. */
  let resets = $state(0);

  /** The last download of the visit, which the install guide is about: a new one each time. */
  let downloaded = $state.raw<{ choice: Choice }>();

  /**
   * The names of the bases, loaded for the player who has items or pastes one. Whoever needs them
   * loads them here, the downloads too: the page then says of an item what its filters do with it.
   */
  let table = $state.raw<BaseTable>();
  const loadTable = () => loadBaseTable().then((loaded) => (table = loaded));

  // Until the table is there, an item kept from the last visit has its English name, unless its base
  // is one of the examples.
  const namesOf = $derived(
    table ? namesIn(table, lang) : namesAmong(exampleNames),
  );

  const hasItems = $derived(profile.items.length > 0);
  $effect(() => {
    // Not said when it fails: the preview draws every item until then, and the download, which
    // needs the table too, says it.
    if (hasItems) loadTable().catch(() => {});
  });

  // What the filters hold of the items: a patch may have taken the base of one away since.
  const read = $derived(table && readInTable(profile.items, table));
  const previewed = $derived(
    read ? { ...profile, items: read.written } : profile,
  );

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

  let yourItems: YourItems;

  function reset() {
    // A new one, as any answer: what was said of an earlier download goes with the answers.
    profile = { ...DEFAULT_PROFILE };
    restored = false;
    clearProfile(storageOf);
    yourItems.forget();
    wasReset = true;
    resets += 1;
  }
</script>

<svelte:window bind:innerHeight={screenHeight} />

<!-- What needs the script gives way to a message when it fails (script-needed.astro). -->
<form
  data-needs-script
  autocomplete="off"
  inert={!ready}
  onsubmit={(event) => event.preventDefault()}
>
  {#if restored}
    <p class="welcome">{texts.welcome}</p>
  {/if}
  <Questionnaire {texts} {profile} {namesOf} onanswer={answer} />
  <YourItems
    bind:this={yourItems}
    title={texts.groups.items}
    texts={texts.items}
    items={profile.items}
    leftOut={read?.leftOut ?? []}
    {table}
    {loadTable}
    {namesOf}
    onitems={(items) => answer({ items })}
  />
  <button class="small-button reset" type="button" onclick={reset}>
    {texts.reset}
  </button>
  <!-- A new text each time: a screen reader says nothing of the same one written again. -->
  <p class="visually-hidden" role="status">
    {#key resets}{wasReset ? texts.resetDone : ""}{/key}
  </p>
</form>

<aside
  data-needs-script
  bind:offsetHeight={sideHeight}
  style:--side-top={ready ? `${sideTop}px` : undefined}
>
  <LivePreview {texts} profile={previewed} {namesOf} />
  <Download
    texts={texts.download}
    {report}
    {profile}
    {ready}
    {loadTable}
    {namesOf}
    ondownload={(choice) => (downloaded = { choice })}
  />
</aside>

<InstallGuide
  texts={texts.install}
  download={texts.download}
  {report}
  {profile}
  {downloaded}
  {ready}
  {loadTable}
/>

<style>
  .welcome {
    margin-top: var(--space-6);
    color: var(--color-accent);
    font-size: var(--size-label);
  }

  .reset {
    display: block;
    margin-top: var(--space-8);
  }

  /* On a phone, the preview and the button are parts of the page: the button is held at the foot of
     the screen from the questions on, not from the preview. */
  aside {
    display: contents;
  }

  @media (width >= 1000px) {
    form {
      grid-area: 1 / 1;
    }

    aside {
      display: block;
      position: sticky;
      z-index: 1;
      grid-area: 1 / 2 / 3 / 3;
      top: var(--side-top, var(--space-4));
      margin-block: var(--space-8) var(--space-12);
    }
  }
</style>
