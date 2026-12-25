<!--
  The install guide (specs.md, Player install text): one guide per system, the one of the visitor
  shown first. The three are in the page and the field that is ticked shows its own, so that the
  guide works without the script too, which only finds the system, copies the path, offers to
  install the filters where the browser can write them in the folder of the game, and gives the
  prompt for an AI agent.
-->
<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import type { Choice } from "../../lib/download";
  import {
    FOLDERS,
    foldersIn,
    stepsOf,
    SYSTEMS,
    systemOf,
    type System,
  } from "../../lib/install";
  import type { BaseTable } from "../../lib/items/bases";
  import type { Profile } from "../../lib/profile/profile";
  import { filterNameOf, PACK_ARCHIVE } from "../../lib/profile/stages";
  import { fill, piecesOf } from "../../lib/text";
  import { copyText } from "../../scripts/copy-text";
  import { canPickFolder } from "../../scripts/pick-folder";
  import AgentPrompt from "./agent-prompt.svelte";
  import Choices from "./choices.svelte";
  import FolderInstall from "./folder-install.svelte";
  import GroupHeading from "./group-heading.svelte";
  import type { ForgeTexts, ReportLink } from "./texts";

  interface Props {
    texts: ForgeTexts["install"];
    /** The words of the download, for the button that installs the filters. */
    download: ForgeTexts["download"];
    report: ReportLink;
    /** The answers of the player: the last step names the file of their stage. */
    profile: Profile;
    /** What there is to install: the pack, or one filter alone. */
    downloaded: Choice;
    /** How many files the player downloaded in this visit. */
    downloads: number;
    /** Whether the island runs: before, nothing would be copied. */
    ready: boolean;
    /** Loads the table of the bases, for the button that installs the filters. */
    loadTable: () => Promise<BaseTable>;
  }

  const {
    texts,
    download,
    report,
    profile,
    downloaded,
    downloads,
    ready,
    loadTable,
  }: Props = $props();

  /** The system ticked in the HTML of the build, before the script runs. */
  const BUILT: System = "windows";

  /**
   * The system of the visitor, or the one they ticked before the script ran: read now, since
   * Svelte then ticks the fields as it is told.
   */
  function firstSystem(): System {
    if (typeof document === "undefined") return BUILT;
    const ticked = SYSTEMS.find((one) =>
      document.querySelector(`#install [value="${one}"]:checked`),
    );
    return ticked && ticked !== BUILT ? ticked : systemOf(navigator.userAgent);
  }

  /** How long a button says that its text is copied, or how to copy it, in milliseconds. */
  const SAID = { copied: 1600, selected: 6000 };

  let system = $state(firstSystem());
  /** What a button says after a click, and of which text: a path, or the prompt for an agent. */
  let said = $state<{ of: System | "prompt"; words: string }>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** The names of the texts, in bold. The game lists a filter without its extension. */
  const names = $derived({
    archive: PACK_ARCHIVE,
    menu: texts.menu,
    file: filterNameOf(profile.stage),
  });

  /** Whether the browser can write the filters in the folder of the game: known in the page. */
  let installs = $state(false);
  onMount(() => (installs = canPickFolder()));

  /** Whether the steps by hand are unfolded: once a file is there to install by hand. */
  let byHand = $state(false);
  $effect(() => {
    if (downloads > 0) byHand = true;
  });

  onDestroy(() => clearTimeout(timer));

  async function copy(of: System | "prompt", text: string, shown: HTMLElement) {
    const outcome = (await copyText(text, shown)) ? "copied" : "selected";
    const keys = systemOf(navigator.userAgent) === "mac" ? "⌘C" : "Ctrl+C";
    said = { of, words: fill(texts[outcome], { keys }) };
    clearTimeout(timer);
    timer = setTimeout(() => (said = undefined), SAID[outcome]);
  }
</script>

{#snippet line(words: string)}
  <p>
    {#each piecesOf(words, names) as { text, replaced }, index (index)}{#if replaced}<b>
          {text}
        </b>{:else}{text}{/if}{/each}
  </p>
{/snippet}

{#snippet stepsBy(one: System)}
  {const folder = $derived(FOLDERS[one])}
  <ol class={one}>
    {#each stepsOf(downloaded) as step (step)}
      <li>
        <h3>
          {step === "drop" ? texts.drop[downloaded] : texts.steps[step]}
        </h3>
        {@render line(texts.guides[one][step])}
        {#if folder?.step === step}
          <button
            type="button"
            onclick={({ currentTarget }) =>
              copy(one, folder.path, currentTarget.querySelector("code")!)}
          >
            <code>
              {#each foldersIn(folder.path) as part, index (index)}{part}<wbr
                />{/each}
            </code>
            {#if ready}
              <span>{said?.of === one ? said.words : texts.copy}</span>
            {/if}
          </button>
        {/if}
        {#if step === "unzip" || step === "drop"}
          <p class="again">
            {step === "unzip"
              ? texts.again.unzip
              : texts.again.drop[downloaded]}
          </p>
        {/if}
      </li>
    {/each}
  </ol>
{/snippet}

<section id="install">
  <GroupHeading title={texts.title} weapon="blade-star" />
  <div class="systems" role="radiogroup" aria-label={texts.system}>
    <Choices
      type="radio"
      name="system"
      answers={SYSTEMS}
      labels={texts.systems}
      chosen={[system]}
      onchoose={(chosen) => (system = chosen)}
    />
  </div>
  <!-- Nothing would be copied before the island runs; the prompt is about the pack alone. -->
  {#if ready && downloaded === "pack"}
    <AgentPrompt
      texts={texts.agent}
      said={said?.of === "prompt" ? said.words : undefined}
      oncopy={(prompt, shown) => copy("prompt", prompt, shown)}
    />
  {/if}
  <!-- In the page whatever the system looked at, so that what the button says stays. -->
  {#if installs}
    <ol class="windows">
      <li>
        <h3>{texts.folder.title}</h3>
        <FolderInstall
          texts={texts.folder}
          building={download.building}
          failures={download}
          {report}
          {profile}
          {loadTable}
        />
      </li>
      <li>
        <h3>{texts.steps.pick}</h3>
        {@render line(texts.folder.next)}
      </li>
    </ol>
    <details bind:open={byHand}>
      <summary>{texts.folder.byHand}</summary>
      {@render stepsBy("windows")}
    </details>
  {/if}
  {#each SYSTEMS as one (one)}
    {#if !(installs && one === "windows")}
      {@render stepsBy(one)}
    {/if}
  {/each}
  <!-- A new text each time: a screen reader says nothing of the same one written again. -->
  <p class="visually-hidden" aria-live="polite">
    {#key said}{said?.words ?? ""}{/key}
  </p>
</section>

<style>
  section {
    position: relative;
    isolation: isolate;
    margin-top: var(--space-12);

    /* The room for the weapon behind the title, over the padding of the band. */
    padding: calc(2 * var(--space-12)) 0 var(--space-12);
  }

  /* The band runs from one edge of the screen to the other, behind the two columns. */
  section::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0 -100vw;
    background: var(--color-band);
  }

  /* Over the weapon behind the title, as the questions. */
  .systems {
    position: relative;
    z-index: 1;
    margin-top: var(--space-8);
  }

  ol {
    /* The shaft of the spear, from the left edge. */
    --shaft: 22px;

    display: none;
    position: relative;
    isolation: isolate;
    gap: var(--space-10);
    margin-top: var(--space-8);
    padding-bottom: 66px;
    list-style: none;
    counter-reset: step;
  }

  section:has(:global([value="windows"]:checked)) .windows,
  section:has(:global([value="linux"]:checked)) .linux,
  section:has(:global([value="mac"]:checked)) .mac {
    display: grid;
  }

  /* One faint spear behind the steps, its point under the last one. */
  ol::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0 auto 0 calc(var(--shaft) - 11px);
    width: 23px;
    background: linear-gradient(transparent, var(--color-accent) 35%);
    opacity: 0.13;
    mask:
      linear-gradient(#000000, #000000) 11px 0 / 1px calc(100% - 50px) no-repeat,
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 23 50'%3E%3Cpath d='M10.500 0h2l1 9h-4zM7.500 10h8v2.200h-8z'/%3E%3Cpath d='M11.500 13.200V50C9 41 4 33 1.500 24.500 5.500 23 8.500 19 9.300 13.200z'/%3E%3Cpath d='M11.500 13.200V50C14 41 19 33 21.500 24.500 17.500 23 14.500 19 13.700 13.200z' fill-opacity='.5'/%3E%3C/svg%3E")
        0 100% / 23px 50px no-repeat;
  }

  li {
    position: relative;
    isolation: isolate;
    counter-increment: step;
  }

  /* The number, a watermark on the right, the ones of every step on one axis. */
  li::before {
    content: counter(step);
    position: absolute;
    z-index: -1;
    top: -0.12em;
    right: 0;
    width: 0.72em;
    color: var(--color-accent);
    font-size: var(--size-watermark);
    font-weight: 800;
    font-variant-numeric: lining-nums;
    line-height: 1;
    text-align: center;
    opacity: 0.13;
    pointer-events: none;
  }

  h3 {
    font-size: var(--size-step);
    font-weight: 700;
    letter-spacing: var(--tracking-title);
    line-height: var(--line-heading);
  }

  li p {
    max-width: 56ch;
    margin-top: var(--space-1);
    color: var(--color-text-weak);
  }

  /* The line for an update follows the one above as its next line; under a path, it keeps its room. */
  li .again {
    margin-top: var(--space-3);
  }

  li p + .again {
    margin-top: 0;
  }

  b {
    color: var(--color-text);
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  details {
    display: none;
    margin-top: var(--space-3);
  }

  section:has(:global([value="windows"]:checked)) details {
    display: block;
  }

  summary {
    width: fit-content;
    color: var(--color-accent);
    font-weight: 600;

    /* The room of a finger. */
    line-height: var(--height-choice);
    cursor: pointer;
    transition: color var(--time-hover);
  }

  summary:focus-visible {
    color: var(--color-text);
  }

  @media (hover: hover) {
    summary:hover {
      color: var(--color-text);
    }
  }

  button {
    display: flex;
    align-items: stretch;
    width: 100%;
    max-width: 540px;
    margin-top: var(--space-3);
    padding: 0;
    border: 1px solid var(--color-border);
    background: var(--color-background);
    color: var(--color-accent);
    text-align: left;
    cursor: pointer;
    transition: border-color var(--time-hover);
  }

  @media (hover: hover) {
    button:hover {
      border-color: var(--color-accent);
    }
  }

  code {
    flex: 1;
    padding: var(--space-3);
    font: 500 var(--size-small) / var(--line-body) var(--font-code);
    text-wrap: balance;

    /* Selected for the player when the browser refuses its clipboard. */
    user-select: text;
  }

  button span {
    display: grid;
    place-items: center;
    min-width: 74px;

    /* How to copy by hand goes on two lines, and leaves the path its room on a phone. */
    max-width: 126px;
    padding-inline: var(--space-3);
    background: var(--color-surface);
    color: var(--color-text);
    font: 700 var(--size-small) / var(--line-tight) var(--font-text);
    text-align: center;
  }

  @media (width >= 1000px) {
    section {
      grid-area: 2 / 1;
    }
  }
</style>
