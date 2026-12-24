<!--
  The download (specs.md, Home page, its states): the button, which gives the pack, then what
  happened, said under it, then the link that gives the filter of the stage alone. The files are
  built by src/lib/download.ts. On a computer, the button is the lower edge of the
  preview; on a phone, it stays at the foot of the screen.
-->
<script lang="ts">
  import {
    buildDownload,
    downloadNameOf,
    type Build,
    type Choice,
    type DownloadFile,
  } from "../../lib/download";
  import { stepsOf } from "../../lib/install";
  import { sameItem } from "../../lib/items/pasted";
  import type { Profile } from "../../lib/profile/profile";
  import { PACK_ARCHIVE, STAGES } from "../../lib/profile/stages";
  import { fill, piecesOf, type Piece } from "../../lib/text";
  import { countEvent } from "../../scripts/count-event";
  import { saveFile } from "../../scripts/save-file";
  import type { ForgeTexts, ReportLink } from "./texts";

  interface Props {
    texts: ForgeTexts["download"];
    report: ReportLink;
    profile: Profile;
    /** Whether the island runs: before, a click would be lost. */
    ready: boolean;
    /** Called once a file is given to the browser. */
    ondownload: (choice: Choice) => void;
  }

  const { texts, report, profile, ready, ondownload }: Props = $props();

  /** What the last click gave, and the answers it stands for: it is gone once one changes. */
  type Outcome = { readonly answers: Profile; readonly choice: Choice } & (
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
          ? // The button gives the pack: nothing « again » after one filter alone.
            outcome.choice === "pack"
            ? texts.again
            : texts.start
          : outcome.status === "not-loaded"
            ? texts.retry
            : texts.start,
  );

  /**
   * What the file was written without, one line for the rules and one for the items, however many
   * there are: the first name, then how many others. The list of the items names each of them with
   * the reason, the header of each file each of its rules. The six filters of the pack leave out
   * much the same: each name is said once.
   */
  function leftOutOf({ leftOut, itemsLeftOut }: DownloadFile): Piece[][] {
    const rules = [...new Set(leftOut.map(({ name }) => name))];
    // By their rarity too, as in the list: two items of one base are two.
    const items = itemsLeftOut
      .filter(
        (item, index) =>
          itemsLeftOut.findIndex((one) => sameItem(one, item)) === index,
      )
      .map(({ bases }) => bases.join(" / "));
    return [
      ...lineOf(texts.leftOutRules, rules),
      ...lineOf(texts.leftOutItems, items),
    ];
  }

  /** The line of these names, its names apart to be drawn in bold; none without a name. */
  function lineOf(line: string, names: string[]): Piece[][] {
    const [first, ...others] = names;
    if (first === undefined) return [];
    const count =
      others.length === 1
        ? texts.oneOther
        : fill(texts.others, { count: String(others.length) });
    const said =
      others.length === 0
        ? [{ text: first, replaced: true }]
        : piecesOf(texts.andOthers, { first, others: count });
    return [
      piecesOf(line, { names: first }).flatMap((piece) =>
        piece.replaced ? said : [piece],
      ),
    ];
  }

  async function download(choice: Choice) {
    if (building) return;
    building = true;
    let asked: Profile;
    let build: Build;
    // An answer changed while the filters were built: the player gets those of what they see.
    do {
      asked = profile;
      build = await buildDownload(choice, asked, new Date());
    } while (build.status === "built" && asked !== profile);
    building = false;
    if (build.status === "built") {
      saveFile(build.file.fileName, build.file.content);
      countEvent("filter-downloaded");
      last = { ...build, choice, answers: asked };
      ondownload(choice);
    } else {
      console.error(build.cause);
      last = { status: build.status, choice, answers: profile };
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
  <button
    class="main"
    type="button"
    aria-disabled={building}
    onclick={() =>
      // « Try again » asks for what failed.
      download(outcome?.status === "not-loaded" ? outcome.choice : "pack")}
  >
    <span>{words}</span>
  </button>
  <div class="result" aria-live="polite">
    {#if building}
      <!-- Nothing: the button says it. -->
    {:else if outcome?.status === "built"}
      {@const lines = leftOutOf(outcome.file)}
      <p>
        {texts.done}<span class="on-computer">
          {` · ${outcome.file.fileName}`}
        </span>
      </p>
      <p>
        <a class="next" href="#install">
          {fill(texts.next[outcome.choice], {
            steps: String(stepsOf(outcome.choice).length),
          })}
        </a>
      </p>
      {#if lines.length > 0}
        <ul>
          {#each lines as line, index (index)}
            <li>
              {#each line as piece, place (place)}
                {#if piece.replaced}<b>{piece.text}</b>{:else}{piece.text}{/if}
              {/each}
            </li>
          {/each}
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
    <p class="pack file on-computer">
      {fill(texts.pack, {
        archive: PACK_ARCHIVE,
        count: String(STAGES.length),
      })}
    </p>
  {/if}
</div>
<p class="one" inert={!ready}>
  <button
    type="button"
    aria-disabled={building}
    onclick={() => download("stage")}
  >
    {texts.one}
    <span class="file">{downloadNameOf("stage", profile)}</span>
  </button>
</p>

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

  .main {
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

  .main span {
    transform: translateY(var(--nudge-action));
  }

  /* Under a mouse alone: a finger would leave the button white. */
  @media (hover: hover) {
    .main:hover {
      background: var(--color-text);
      box-shadow: 0 0 28px var(--color-glow);
    }
  }

  .main[aria-disabled="true"] {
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
  .pack {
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

  li b {
    color: var(--color-text);
    font-weight: 600;
  }

  .file {
    color: var(--color-text-weak);
    font-size: var(--size-caption);
    overflow-wrap: anywhere;
  }

  .one {
    padding-top: var(--space-4);
    text-align: center;
  }

  /* Its words, then the name of its file: the room of a finger, and one outline around both. */
  .one button {
    min-height: var(--height-choice);
    padding: 0 var(--space-2);
    border: 0;
    background: none;
    color: var(--color-accent);
    font: 600 var(--size-small) / var(--line-heading) var(--font-text);
    cursor: pointer;
    transition: color var(--time-hover);
  }

  .one button:hover,
  .one button:focus-visible {
    color: var(--color-text);
  }

  .one button[aria-disabled="true"] {
    color: var(--color-accent);
    opacity: 0.55;
    cursor: progress;
  }

  .one .file {
    display: block;
    margin-top: var(--space-1);
    font-weight: 400;
  }

  /* The foot of a phone stays low. */
  .on-computer {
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

    .on-computer {
      display: revert;
    }
  }

  /* A laptop: the preview and the download stay whole on the screen. */
  @media (width >= 1000px) and (height <= 800px) {
    .one {
      padding-top: var(--space-2);
    }

    ul {
      padding-block: var(--space-1);
    }
  }
</style>
