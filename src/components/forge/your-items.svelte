<!--
  The items of the player (specs.md, Your items): the field where an item copied in the game is
  pasted, and the list of the items added, the last one first. The text is read by
  src/lib/items/pasted.ts, and never shown: only the name of the item, for a moment.
-->
<script lang="ts">
  import { onMount, tick } from "svelte";
  import type { BaseTable } from "../../lib/items/bases";
  import {
    addItem,
    MAX_ITEMS,
    removeItem,
    type PastedItem,
  } from "../../lib/items/list";
  import type { NamesOf } from "../../lib/items/names";
  import { readItem } from "../../lib/items/pasted";
  import { systemOf } from "../../lib/install";
  import { plainBasesOf } from "../../lib/rules/items";
  import { fill, piecesOf } from "../../lib/text";
  import GroupHeading from "./group-heading.svelte";
  import Question from "./question.svelte";
  import type { ForgeTexts } from "./texts";

  interface Props {
    title: string;
    texts: ForgeTexts["items"];
    /** In the order they were added. */
    items: readonly PastedItem[];
    /** Those the filters are written without, their base gone from the table. */
    leftOut: readonly PastedItem[];
    /** The table of the bases, once it is loaded. */
    table: BaseTable | undefined;
    /** Loads the table; it rejects when the file doesn't load. */
    loadTable: () => Promise<BaseTable>;
    /** The names of the items in the language of the page. */
    namesOf: NamesOf;
    onitems: (items: readonly PastedItem[]) => void;
  }

  const {
    title,
    texts,
    items,
    leftOut,
    table,
    loadTable,
    namesOf,
    onitems,
  }: Props = $props();

  type Refusal = keyof ForgeTexts["items"]["refused"];

  /** How long the field says the name of the item pasted, in milliseconds. */
  const SAID = 2600;

  let field: HTMLTextAreaElement;
  let list = $state<HTMLUListElement>();

  let refusal = $state<Refusal>();
  /** The name of the item just pasted: in the field for a moment, then to a screen reader alone. */
  let pasted = $state<string>();
  let isSaid = $state(false);
  let wait: ReturnType<typeof setTimeout> | undefined;

  const isFull = $derived(items.length >= MAX_ITEMS);
  /** The last one first, each with its place in the profile. */
  const lines = $derived(
    items.map((item, index) => ({ item, index })).reverse(),
  );

  let pasteKeys = $state("Ctrl+V");
  onMount(() => {
    if (systemOf(navigator.userAgent) === "mac") pasteKeys = "⌘V";
    return () => clearTimeout(wait);
  });

  function nameOf(bases: readonly string[]): string {
    const [one, other] = namesOf(bases);
    return other === undefined
      ? one!
      : fill(texts.twoBases, { one: one!, other });
  }

  /** What the line of an item adds: why it is left out, or what stands out with it. */
  function noteOf(item: PastedItem): string | undefined {
    if (leftOut.includes(item)) return texts.gone;
    const plain = table ? plainBasesOf(table, item) : [];
    if (plain.length > 0)
      return fill(texts.runeforged, {
        rarity: texts.rarities[item.rarity].toLowerCase(),
        base: nameOf(plain),
      });
    return item.rarity === "unique" ? texts.everyUnique : undefined;
  }

  /** Takes off what was said of the last item. */
  function quiet() {
    isSaid = false;
    pasted = undefined;
    refusal = undefined;
  }

  /** Counts the resets: what was pasted before one is no longer waited for. */
  let resets = 0;

  /** The answers are reset: nothing is said any more, and nothing being read is added. */
  export function forget() {
    resets++;
    quiet();
  }

  async function add(copied: string) {
    if (copied.trim() === "") return;
    // Emptied, so that a screen reader says the same reason again.
    quiet();
    const before = resets;
    let known: BaseTable;
    try {
      known = await loadTable();
    } catch (cause) {
      console.error(cause);
      if (resets === before) refusal = "not-loaded";
      return;
    }
    if (resets !== before) return;
    const reading = readItem(known, copied);
    if ("refusal" in reading) {
      refusal = reading.refusal;
      return;
    }
    // Read after the wait: another item may have been added meanwhile.
    const added = addItem(items, reading.item);
    if ("refusal" in added) {
      // A full list is said in the field.
      refusal = added.refusal === "full" ? undefined : added.refusal;
      return;
    }
    refusal = undefined;
    pasted = nameOf(reading.item.bases);
    isSaid = true;
    clearTimeout(wait);
    wait = setTimeout(() => (isSaid = false), SAID);
    onitems(added.items);
  }

  function onpaste(event: ClipboardEvent) {
    const copied = event.clipboardData?.getData("text/plain") ?? "";
    // Without a text to read, the paste is left to the browser: a field that stops every paste is
    // told to block them (Lighthouse).
    if (copied === "") return;
    event.preventDefault();
    void add(copied);
  }

  /** What comes without a paste, typed or dropped, is read the same way, and doesn't stay either. */
  function oninput() {
    const { value } = field;
    field.value = "";
    void add(value);
  }

  async function remove(index: number, place: number, byKeyboard: boolean) {
    quiet();
    onitems(removeItem(items, index));
    if (!byKeyboard) return;
    // The button is gone with its line: the keyboard goes to the next one, or back to the field.
    await tick();
    const buttons = list?.querySelectorAll("button") ?? [];
    (buttons[Math.min(place, buttons.length - 1)] ?? field).focus();
  }
</script>

{#snippet hint()}
  {#each piecesOf(texts.hint, { keys: "Ctrl+C" }) as piece, index (index)}
    {#if piece.replaced}<kbd>{piece.text}</kbd>{:else}{piece.text}{/if}
  {/each}
{/snippet}

<section>
  <GroupHeading {title} weapon="blade-vine" />

  <Question id="items" title={texts.title} {hint}>
    <div class="zone">
      <textarea
        bind:this={field}
        name="item"
        rows="2"
        aria-labelledby="items-title"
        aria-describedby="items-how"
        readonly={isFull}
        onfocus={() =>
          // Before the paste, which then waits for nothing. Its failure is said at the paste.
          loadTable().catch(() => {})}
        {onpaste}
        {oninput}></textarea>
      <p class={["how", { said: isSaid }]} id="items-how">
        {#if isSaid && pasted !== undefined}
          {#each piecesOf( texts.pasted, { name: pasted } ) as piece, index (index)}
            {#if piece.replaced}<b>{piece.text}</b>{:else}{piece.text}{/if}
          {/each}
        {:else if isFull}
          {texts.full}
        {:else}
          {#each piecesOf( texts.paste, { keys: pasteKeys } ) as piece, index (index)}
            {#if piece.replaced}<kbd>{piece.text}</kbd>{:else}{piece.text}{/if}
          {/each}
        {/if}
      </p>
    </div>
    <div class="result" aria-live="polite">
      {#if refusal}
        <p class="refusal">{texts.refused[refusal]}</p>
      {:else if pasted !== undefined}
        <!-- The eye reads it in the field. -->
        <p class="visually-hidden">
          {fill(texts.pasted, { name: pasted })}{#if isFull}. {texts.full}{/if}
        </p>
      {/if}
    </div>
    {#if lines.length > 0}
      <ul bind:this={list}>
        {#each lines as { item, index }, place (`${item.rarity} ${item.bases.join()}`)}
          {const name = $derived(nameOf(item.bases))}
          {const note = $derived(noteOf(item))}
          <li>
            <span>
              {texts.rarities[item.rarity]} · <b>{name}</b>
              {#if note}<small>{note}</small>{/if}
            </span>
            <button
              class="link-button"
              type="button"
              aria-label="{texts.remove} {name}"
              onclick={({ detail }) => remove(index, place, detail === 0)}
            >
              {texts.remove}
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </Question>
</section>

<style>
  /* The room of the groups of the questionnaire, which it follows. */
  section {
    margin-top: var(--space-20);
    padding-top: var(--space-8);
  }

  kbd {
    color: var(--color-text);
    font: 700 0.95em/1 var(--font-code);
  }

  .zone {
    position: relative;
  }

  textarea {
    display: block;
    width: 100%;
    margin-top: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border: 1px dashed var(--color-text-faint);
    border-radius: 0;
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    resize: none;
    overflow: hidden;
  }

  textarea:read-only {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Over the field, on its first line. */
  .how {
    position: absolute;
    top: calc(var(--space-3) + 1px);
    left: calc(var(--space-4) + 1px);
    right: calc(var(--space-4) + 1px);
    color: var(--color-text-weak);
    pointer-events: none;
  }

  .said {
    color: var(--color-accent);
    animation: said 0.3s ease-out;
  }

  .refusal {
    margin-top: var(--space-2);
    color: var(--color-error);
    font-size: var(--size-label);
  }

  ul {
    margin: var(--space-3) 0 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: 0 0 0 var(--space-4);
    background: var(--color-row-alt);
    font-size: var(--size-answer);
  }

  li:nth-child(odd) {
    background: var(--color-row);
  }

  li span {
    padding-block: var(--space-3);
    overflow-wrap: anywhere;
  }

  small {
    display: block;
    color: var(--color-text-weak);
    font-size: var(--size-small);
  }

  button {
    flex: none;
    align-self: stretch;
    padding-inline: var(--space-4);
    font-size: var(--size-answer);
    line-height: var(--line-body);
  }

  @keyframes said {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
</style>
