<!--
  « Install in my game folder » (specs.md, Player install text): the browser asks the player for the
  folder of the game, then the six filters are written there, without an archive. The first step of
  the install guide where the browser can do it.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import { buildFilters, buildForAnswers } from "../../lib/download";
  import { isGameFolder, writeFilters } from "../../lib/game-folder";
  import type { BaseTable } from "../../lib/items/bases";
  import type { Profile } from "../../lib/profile/profile";
  import { piecesOf } from "../../lib/text";
  import { countEvent } from "../../scripts/count-event";
  import {
    askAgain,
    forgetFolder,
    keepFolder,
    keptFolder,
    pickFolder,
  } from "../../scripts/pick-folder";
  import Failure from "./failure.svelte";
  import type { ForgeTexts, ReportLink } from "./texts";

  interface Props {
    texts: ForgeTexts["install"]["folder"];
    /** The words of the download for what this button shares with it. */
    building: string;
    failures: Pick<ForgeTexts["download"], "notLoaded" | "notBuilt">;
    report: ReportLink;
    profile: Profile;
    /** Loads the table of the bases, which the preview and the list then read too. */
    loadTable: () => Promise<BaseTable>;
  }

  const { texts, building, failures, report, profile, loadTable }: Props =
    $props();

  type Status =
    "installed" | "wrong" | "not-written" | "not-loaded" | "not-built";

  /** The folder of the last visit, or of the last click: the browser asks for it once. */
  let folder = $state.raw<FileSystemDirectoryHandle>();
  /** From the click to the end: the window of the browser is open, then the filters are built. */
  let busy = $state(false);
  let isBuilding = $state(false);
  /** What the last click gave, and the answers it stands for: it is gone once one changes. */
  let last = $state.raw<{ answers: Profile; status: Status }>();
  const status = $derived(
    last?.answers === profile && !busy ? last.status : undefined,
  );

  onMount(async () => {
    const kept = await keptFolder();
    folder ??= kept;
  });

  /** The folder to write in, asked to the player; nothing when they refuse, or it isn't the one. */
  async function askFolder(): Promise<FileSystemDirectoryHandle | undefined> {
    if (folder) {
      const answer = await askAgain(folder);
      if (answer === "granted") return folder;
      // Refused for good: the next click asks for a folder again.
      if (answer === "denied") await forget();
      return;
    }
    const picked = await pickFolder();
    if (!picked || (await isGameFolder(picked))) return picked;
    say("wrong");
    return;
  }

  async function forget() {
    folder = undefined;
    await forgetFolder();
  }

  function say(what: Status) {
    last = { answers: profile, status: what };
  }

  async function install() {
    if (busy) return;
    busy = true;
    last = undefined;
    try {
      const asked = await askFolder();
      if (!asked) return;
      isBuilding = true;
      const build = await buildForAnswers(
        () => profile,
        (answers) =>
          buildFilters("pack", answers, new Date(), { table: loadTable }),
      );
      if (build.status !== "built") {
        console.error(build.cause);
        say(build.status);
        return;
      }
      const written = profile;
      await writeFilters(asked, build.filters);
      folder = asked;
      // An answer changed while the files were written isn't in them: nothing is said of it.
      last = { answers: written, status: "installed" };
      countEvent("filter-downloaded");
      await keepFolder(asked);
    } catch (cause) {
      // The folder may be gone, or the disk full: the next click asks for the folder again.
      console.error(cause);
      say("not-written");
      await forget();
    } finally {
      busy = false;
      isBuilding = false;
    }
  }
</script>

{#snippet line(text: string, values: Readonly<Record<string, string>>)}
  <p>
    {#each piecesOf(text, values) as piece, index (index)}{#if piece.replaced}<b>
          {piece.text}
        </b>{:else}{piece.text}{/if}{/each}
  </p>
{/snippet}

{#if folder}
  {@render line(texts.known, { name: folder.name })}
{:else}
  {@render line(texts.pick, { folder: texts.path })}
{/if}
<!-- Not `disabled`, which would take the keyboard off the button meanwhile. -->
<button type="button" aria-disabled={busy} onclick={install}>
  {isBuilding ? building : folder ? texts.update : texts.start}
</button>
<div class="said" aria-live="polite">
  {#if status === "installed"}
    <p class="done">{texts.done}</p>
  {:else if status === "wrong"}
    <div class="error">
      {@render line(texts.wrong, { folder: texts.path })}
    </div>
  {:else if status === "not-written"}
    <div class="error"><p>{texts.notWritten}</p></div>
  {:else if status === "not-loaded"}
    <Failure message={failures.notLoaded} {report} />
  {:else if status === "not-built"}
    <Failure message={failures.notBuilt} {report} />
  {/if}
</div>
<p class="only">{texts.only}</p>

<style>
  p {
    max-width: 56ch;
    margin-top: var(--space-1);
    color: var(--color-text-weak);
  }

  b {
    color: var(--color-text);
    font-weight: 600;
  }

  button {
    margin-top: var(--space-3);
    min-height: var(--height-choice);
    padding-inline: var(--space-4);
    border: 1px solid var(--color-accent);
    background: var(--color-background);
    color: var(--color-accent);
    font: 600 var(--size-answer) / var(--line-body) var(--font-text);
    cursor: pointer;
    transition: border-color var(--time-hover);
  }

  @media (hover: hover) {
    button:hover {
      border-color: var(--color-text);
    }
  }

  button[aria-disabled="true"] {
    opacity: 0.55;
    cursor: progress;
  }

  .said:not(:empty),
  .only {
    margin-top: var(--space-3);
  }

  .done {
    color: var(--color-accent);
    font-weight: 700;
  }

  .error p {
    color: var(--color-error);
  }
</style>
