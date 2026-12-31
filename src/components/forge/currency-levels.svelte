<!--
  « Scrolls and quality »: six currencies, each on one of four levels (docs/branding.md). A line shows
  the label the filter of the stage draws, and four rising bars that set its level. The real field, a
  slider, lies over the bars, unseen: the keyboard, the finger and the screen readers use that one. A
  line never touched follows the loot level of each filter; once touched, its level holds in the six,
  and the line says so.
-->
<script lang="ts">
  import type { NamesOf } from "../../lib/items/names";
  import { currencyDropOf } from "../../lib/preview/drops";
  import {
    CURRENCIES,
    CURRENCY_BASES,
    CURRENCY_LEVELS,
    levelOf,
    suggestedLevelOf,
    withLevel,
    type Currency,
    type CurrencyLevel,
    type CurrencyLevels,
  } from "../../lib/profile/currencies";
  import type { Profile } from "../../lib/profile/profile";
  import { lootLevelOf } from "../../lib/profile/stages";
  import { fill } from "../../lib/text";
  import DropLabel from "./drop-label.svelte";
  import GameImage from "./game-image.svelte";
  import type { ForgeTexts } from "./texts";

  interface Props {
    texts: ForgeTexts["currencies"];
    profile: Profile;
    /** The names of the currencies in the language of the page. */
    namesOf: NamesOf;
    onchoose: (currencies: CurrencyLevels) => void;
  }

  const { texts, profile, namesOf, onchoose }: Props = $props();

  const lootLevel = $derived(lootLevelOf(profile.stage, profile.lootShift));
  const count = $derived(Object.keys(profile.currencies).length);

  let lines: HTMLElement;
  /** The lines whose second text is cut, which a tip shows whole. */
  let cut: Partial<Record<Currency, boolean>> = $state({});
  /** Whether Escape closed the tip, until the pointer or the keyboard comes to another line. */
  let quiet = $state(false);
  /** The line a pointer took, its field, and what the player had chosen for it. */
  let taken: {
    pointer: number;
    field: HTMLElement;
    currency: Currency;
    before: CurrencyLevel | undefined;
  } | null = null;

  function choose(currency: Currency, level: CurrencyLevel | undefined) {
    onchoose(withLevel(profile.currencies, currency, level));
  }

  // The end of a press: the line takes the level of the bar under the pointer. The field alone
  // wouldn't say it of the bar already lit: a finger there sends neither `input` nor `click`.
  function hold({ pointerId, clientX }: PointerEvent) {
    if (taken?.pointer !== pointerId) return;
    const { left, width } = taken.field.getBoundingClientRect();
    const last = CURRENCY_LEVELS.length - 1;
    const bar = Math.floor(((clientX - left) / width) * CURRENCY_LEVELS.length);
    choose(taken.currency, CURRENCY_LEVELS[Math.min(Math.max(bar, 0), last)]);
    taken = null;
  }

  // A finger that lands on the bars to scroll the page moves them at once; the browser then cancels
  // the gesture.
  function giveBack({ pointerId }: PointerEvent) {
    if (taken?.pointer !== pointerId) return;
    if (profile.currencies[taken.currency] !== taken.before)
      choose(taken.currency, taken.before);
    taken = null;
  }

  /** The button goes away with what it takes back: the keyboard stays in the question. */
  function focusField(currency: Currency) {
    lines
      .querySelector<HTMLInputElement>(`input[name="${currency}"]`)
      ?.focus({ preventScroll: true });
  }

  function watchCut(currency: Currency) {
    return (words: HTMLElement) => {
      const watch = new ResizeObserver(() => {
        cut[currency] = words.scrollWidth > words.clientWidth;
      });
      watch.observe(words);
      return () => watch.disconnect();
    };
  }
</script>

<svelte:window
  onpointerup={hold}
  onpointercancel={giveBack}
  onkeydown={({ key }) => {
    if (key === "Escape") quiet = true;
  }}
/>

<div class={["lines", { quiet }]} bind:this={lines}>
  {#each CURRENCIES as currency (currency)}
    {const level = $derived(levelOf(profile.currencies, currency, lootLevel))}
    {const suggested = $derived(suggestedLevelOf(currency, lootLevel))}
    {const rank = $derived(CURRENCY_LEVELS.indexOf(level))}
    {const isOwn = $derived(profile.currencies[currency] !== undefined)}
    {const name = $derived(namesOf([CURRENCY_BASES[currency]])[0]!)}
    <div class={["line", { own: isOwn, off: level === "hidden" }]}>
      <span class="art"><GameImage name={currency} /></span>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span
        class={["what", { cut: cut[currency] }]}
        onpointerenter={() => (quiet = false)}
      >
        <span id="{currency}-name">{name}</span>
        <small id="{currency}-serves" {@attach watchCut(currency)}>
          {texts.serves[currency]}
        </small>
        <span class="tip" aria-hidden="true">{texts.serves[currency]}</span>
      </span>
      <span class="drawn" aria-hidden="true">
        <DropLabel drop={currencyDropOf(currency, profile, namesOf)} />
      </span>
      <span class="bars">
        <input
          class="covering-field"
          type="range"
          name={currency}
          min="0"
          max={CURRENCY_LEVELS.length - 1}
          step="1"
          value={rank}
          aria-labelledby="{currency}-name"
          aria-describedby="{currency}-serves"
          aria-valuetext="{texts.levels[level]}, {isOwn
            ? texts.yours
            : texts.suggested}"
          onfocus={() => (quiet = false)}
          onpointerdown={({ button, pointerId, currentTarget }) => {
            if (button === 0)
              taken = {
                pointer: pointerId,
                field: currentTarget,
                currency,
                before: profile.currencies[currency],
              };
          }}
          oninput={({ currentTarget }) =>
            choose(currency, CURRENCY_LEVELS[currentTarget.valueAsNumber])}
        />
        {#each CURRENCY_LEVELS as one, bar (one)}
          <i
            class={{
              on: rank > 0 && bar <= rank,
              suggested: one === suggested,
            }}
            style:--bar={bar}
          ></i>
        {/each}
      </span>
      <span class="says">
        <span aria-hidden="true">
          <b>{texts.levels[level]}</b>
          <small>{isOwn ? texts.yours : texts.suggested}</small>
        </span>
        {#if isOwn}
          {const back = $derived(
            fill(texts.back, {
              level: texts.levels[suggested],
              currency: name,
            }),
          )}
          <button
            type="button"
            title={back}
            aria-label={back}
            onclick={() => {
              choose(currency, undefined);
              focusField(currency);
            }}
          >
            ↺
          </button>
        {/if}
      </span>
    </div>
  {/each}
</div>

<p>
  <span aria-live="polite">
    {#if count > 0}
      {count === 1
        ? texts.changedOne
        : fill(texts.changed, { count: `${count}` })}
    {/if}
  </span>
  {#if count > 0}
    <button
      class="link-button"
      type="button"
      onclick={() => {
        onchoose({});
        focusField(CURRENCIES[0]);
      }}
    >
      {texts.backAll}
    </button>
  {/if}
</p>

<style>
  .lines {
    /* One scale for the six labels, so that an imposing one is always the largest: none shrinks, the
       longest one holding at that scale (scripts/check-island.mjs). */
    --scale: 0.35;
    --room: 2000px;

    margin-top: var(--space-3);
    container-type: inline-size;
  }

  .line {
    display: grid;
    grid-template:
      "art what bars" auto
      "drawn drawn says" auto / 44px minmax(0, 1fr) 100px;
    align-items: center;
    gap: var(--space-1) var(--space-3);
    position: relative;
    padding-block: var(--space-3);
  }

  .line + .line {
    border-top: 1px solid var(--color-border);
  }

  /* The line the player changed. */
  .line::before {
    content: "";
    position: absolute;
    top: var(--space-2);
    bottom: var(--space-2);
    left: calc(-1 * var(--space-3));
    width: 2px;
    background: var(--color-accent);
    transform: scaleY(0);
    transition: transform 0.25s var(--ease-draw);
  }

  .own::before {
    transform: none;
  }

  .art {
    grid-area: art;
    height: 44px;
    transition:
      opacity var(--time-hover),
      filter var(--time-hover);
  }

  .art :global(img) {
    width: 44px;
    height: 44px;
    object-fit: contain;
  }

  .off .art {
    opacity: 0.38;
    filter: grayscale(1);
  }

  .what {
    grid-area: what;
    font-size: var(--size-answer);
    font-weight: 600;
    line-height: var(--line-tight);
  }

  small {
    display: block;
    color: var(--color-text-weak);
    font-size: var(--size-caption);
    font-weight: 400;
  }

  .what small {
    margin-top: 2px;
  }

  .drawn {
    grid-area: drawn;
    display: grid;
    place-items: center start;
    min-height: 30px;
  }

  .bars {
    grid-area: bars;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    align-items: end;
    gap: 5px;
    position: relative;
    height: var(--height-choice);
    padding: 4px 4px 10px;
    cursor: pointer;
  }

  .bars input {
    z-index: 1;
  }

  .bars:has(:focus-visible) {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  i {
    position: relative;
    height: calc(25% + var(--bar) * 25%);

    /* Lighter than the lines: at 3:1 on the page, a line hidden, its bars all unlit, still shows. */
    background: #5e5e5e;
    transform-origin: bottom;
    transition:
      background var(--time-hover) calc(var(--bar) * 40ms),
      transform var(--time-hover);
  }

  .on {
    background: var(--color-accent);
  }

  /* The level suggested: a dot under its bar. */
  .suggested::after {
    content: "";
    position: absolute;
    top: calc(100% + 4px);
    left: calc(50% - 2px);
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--color-text-weak);
  }

  .says {
    grid-area: says;
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 36px;
    font-size: var(--size-small);
    line-height: var(--line-tight);
  }

  .own .says small {
    color: var(--color-accent);
  }

  .says button {
    width: 26px;
    height: 36px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-accent);
    font: 700 18px/1 var(--font-text);
    transition: color var(--time-hover);
  }

  .tip {
    display: none;
  }

  p {
    min-height: 24px;
    margin-top: var(--space-2);
    color: var(--color-text-soft);
    font-size: var(--size-small);
  }

  @media (hover: hover) {
    .bars:hover i {
      transform: scaleY(1.06);
    }

    .says button:hover {
      color: var(--color-text);
    }
  }

  /* The narrowest phones, up to 359 px: the six labels together, a step smaller. */
  @container (width < 320px) {
    .drawn {
      --scale: 0.275;
    }
  }

  /* Wide enough, everything on one line: the longest name (« Pierre à aiguiser de forgeron »)
     holds, its label too when it is imposing. What it serves ends with an ellipsis where it
     doesn't, and shows whole in a tip. */
  @container (width >= 655px) {
    .line {
      grid-template:
        "art what drawn bars says" auto / 42px 206px minmax(0, 1fr)
        68px 88px;
      column-gap: 10px;
      padding-block: var(--space-2);
    }

    .what {
      position: relative;
      white-space: nowrap;
    }

    .what small {
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cut .tip {
      display: block;
      position: absolute;
      z-index: 3;
      bottom: calc(100% + 7px);
      left: 0;
      visibility: hidden;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--color-accent);
      background: var(--color-surface);
      box-shadow: 0 6px 20px #000000cc;
      font-size: var(--size-small);
      font-weight: 500;
      opacity: 0;
      transform: translateY(4px);
      transition:
        opacity var(--time-hover),
        transform var(--time-hover),
        visibility var(--time-hover);
    }

    .tip::after {
      content: "";
      position: absolute;
      top: 100%;
      left: 18px;
      width: 9px;
      height: 9px;
      border: solid var(--color-accent);
      border-width: 0 1px 1px 0;
      background: var(--color-surface);
      transform: translateY(-4px) rotate(45deg);
    }

    /* The gap between the words and the tip, so that the pointer can reach it. */
    .tip::before {
      content: "";
      position: absolute;
      inset: 100% 0 -8px;
    }

    .lines:not(.quiet) .what:hover .tip,
    .lines:not(.quiet) .line:has(input:focus-visible) .tip {
      opacity: 1;
      visibility: visible;
      transform: none;
    }
  }

  /* The high contrast of the system takes the grounds away, and they draw the bars. */
  @media (forced-colors: active) {
    i {
      background: graytext;
      forced-color-adjust: none;
    }

    .on {
      background: highlight;
    }

    .suggested::after,
    .line::before {
      background: canvastext;
      forced-color-adjust: none;
    }
  }
</style>
