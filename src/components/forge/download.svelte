<!--
  The download (specs.md, Home page, its states): the button, then what happened, said under it.
  The filter is built by src/lib/download.ts. On a computer, the button is the lower edge of the
  preview; on a phone, it stays at the foot of the screen.
-->
<script lang="ts">
  import {
    buildStageFilter,
    type Build,
    type DownloadFile,
  } from "../../lib/download";
  import type { Profile } from "../../lib/profile/profile";
  import { fileNameOf } from "../../lib/profile/stages";
  import { fill } from "../../lib/text";
  import { countEvent } from "../../scripts/count-event";
  import { saveFile } from "../../scripts/save-file";
  import type { ForgeTexts, ReportLink } from "./texts";

  interface Props {
    texts: ForgeTexts["download"];
    report: ReportLink;
    profile: Profile;
    /** Whether the island runs: before, a click would be lost. */
    ready: boolean;
  }

  const { texts, report, profile, ready }: Props = $props();

  /** What the last click gave, and the answers it stands for: it is gone once one changes. */
  type Outcome = { readonly answers: Profile } & (
    | { readonly status: "built"; readonly file: DownloadFile }
    | { readonly status: "not-loaded" | "not-built" }
  );

  let building = $state(false);
  let last = $state.raw<Outcome>();
  const outcome = $derived(last?.answers === profile ? last : undefined);
  const failure = $derived(
    outcome?.status === "not-loaded"
      ? texts.notLoaded
      : outcome?.status === "not-built"
        ? texts.notBuilt
        : undefined,
  );
  const words = $derived(
    building
      ? texts.building
      : outcome === undefined
        ? texts.start
        : outcome.status === "built"
          ? texts.again
          : outcome.status === "not-loaded"
            ? texts.retry
            : texts.start,
  );

  /** What the file was written without, each said once. */
  function leftOutOf({ leftOut, itemsLeftOut }: DownloadFile): string[] {
    const lines = [
      ...leftOut.map(({ name }) => fill(texts.leftOutRule, { name })),
      ...itemsLeftOut.map(({ bases }) =>
        fill(texts.leftOutItem, { name: bases.join(" / ") }),
      ),
    ];
    return [...new Set(lines)];
  }

  async function download() {
    if (building) return;
    building = true;
    let asked: Profile;
    let build: Build;
    // An answer changed while the file was loading: the player gets the file of what they see.
    do {
      asked = profile;
      build = await buildStageFilter(asked, new Date());
    } while (build.status === "built" && asked !== profile);
    building = false;
    if (build.status === "built") {
      saveFile(build.file.fileName, build.file.text);
      countEvent("filter-downloaded");
      last = { ...build, answers: asked };
    } else {
      console.error(build.cause);
      last = { status: build.status, answers: profile };
    }
  }

  // On a phone, what takes the focus stops above the foot of the screen.
  let height = $state(0);
  $effect(() => {
    document.documentElement.style.setProperty("--foot", `${height}px`);
  });
</script>

<div class="download" inert={!ready} bind:offsetHeight={height}>
  <!-- Not `disabled`, which would take the keyboard off the button while the file is built. -->
  <button type="button" aria-disabled={building} onclick={download}>
    <span>{words}</span>
  </button>
  <div class="result" aria-live="polite">
    {#if building}
      <!-- Nothing: the button says it. -->
    {:else if outcome?.status === "built"}
      {@const lines = leftOutOf(outcome.file)}
      <p>
        {texts.done}<span class="file-done">
          {` · ${outcome.file.fileName}`}
        </span>
      </p>
      <p><a class="next" href="#install">{texts.next}</a></p>
      {#if lines.length > 0}
        <ul>
          {#each lines as line (line)}<li>{line}</li>{/each}
        </ul>
      {/if}
    {:else if failure}
      <p class="error">{failure}</p>
      <p>
        <a href={report.href} target="_blank" rel="noopener">
          {report.label}<span class="visually-hidden"> ({report.newTab})</span>
        </a>
      </p>
    {/if}
  </div>
  {#if !building && !outcome}
    <p class="file">{fileNameOf(profile.stage)}</p>
  {/if}
</div>

<style>
  .download {
    position: sticky;
    z-index: 2;
    bottom: 0;

    /* Under the install guide, which it follows down to the footer. */
    order: 1;
    margin-inline: calc(-1 * var(--gutter));
    padding: var(--space-3) var(--gutter);
    background: linear-gradient(
      transparent,
      var(--color-background) var(--space-3)
    );
    font-size: var(--size-label);
    text-align: center;
  }

  :global(html) {
    scroll-padding-bottom: var(--foot, 0);
  }

  button {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: var(--height-action);
    padding: 0 var(--space-5);
    border: 0;
    background: var(--color-accent);
    color: var(--color-on-accent);
    font: 800 var(--size-action) / var(--line-tight) var(--font-text);
    cursor: pointer;
    transition:
      background var(--time-hover),
      box-shadow var(--time-hover);
  }

  button span {
    transform: translateY(var(--nudge-action));
  }

  /* Under a mouse alone: a finger would leave the button white. */
  @media (hover: hover) {
    button:hover {
      background: var(--color-text);
      box-shadow: 0 0 28px var(--color-glow);
    }
  }

  button[aria-disabled="true"] {
    background: var(--color-accent);
    box-shadow: none;
    opacity: 0.55;
    cursor: progress;
  }

  .result {
    display: grid;
    gap: var(--space-1);
    overflow-wrap: anywhere;
  }

  .result:not(:empty),
  .file {
    margin-top: var(--space-2);
  }

  .next {
    font-size: var(--size-answer);
    font-weight: 700;
  }

  .error {
    color: var(--color-error);
    text-wrap: balance;
  }

  ul {
    display: grid;
    gap: var(--space-1);
    margin-top: var(--space-1);
    padding: var(--space-2) var(--space-3);
    border-left: 2px solid var(--color-accent);
    background: var(--color-surface);
    color: var(--color-text-soft);
    font-size: var(--size-small);
    text-align: left;
  }

  .file {
    color: var(--color-text-weak);
    font-size: var(--size-caption);
    overflow-wrap: anywhere;
  }

  /* The name of the file is on a computer only: the foot of a phone stays low. */
  .file,
  .file-done {
    display: none;
  }

  @media (width >= 1000px) {
    .download {
      position: static;
      margin-inline: 0;
      padding: 0;
      background: none;
    }

    :global(html) {
      scroll-padding-bottom: 0;
    }

    .file {
      display: block;
    }

    .file-done {
      display: inline;
    }
  }
</style>
