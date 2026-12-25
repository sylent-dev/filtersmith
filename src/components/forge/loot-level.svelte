<!--
  How much loot to show: the slider of the loot level and the card that says what the level hides
  and for whom. The slider is a thread with seven marks and a thin bar, with the hand of the level
  slider of Pathweaver (docs/branding.md): it lifts when it is taken, leaves its ghost where it
  was and a short trail behind it, then settles. The real field lies over the drawing, unseen: the
  keyboard, the finger and the screen readers use that one.
-->
<script lang="ts">
  import { SEVERITIES } from "../../lib/profile/severity";
  import {
    shiftTo,
    sliderOf,
    suggestedLootLevel,
    type StageId,
  } from "../../lib/profile/stages";
  import { fill } from "../../lib/text";
  import type { ForgeTexts } from "./texts";

  interface Props {
    texts: ForgeTexts["lootLevel"];
    /** Where the player plays, and its name on the page. */
    stage: StageId;
    stageName: string;
    /** The notches the player moved the slider by (`Profile.lootShift`). */
    shift: number;
    /** What SSF keeps shown though the level hides it, if anything. */
    kept: keyof ForgeTexts["lootLevel"]["ssf"] | null;
    onshift: (shift: number) => void;
  }

  const { texts, stage, stageName, shift, kept, onshift }: Props = $props();

  const LAST = SEVERITIES.length - 1;

  const slider = $derived(sliderOf(stage, shift));
  const suggested = $derived(suggestedLootLevel(stage));
  const rank = $derived(SEVERITIES.indexOf(slider.level));
  const card = $derived(texts.levels[slider.level]);

  let field: HTMLInputElement;
  let trail: HTMLElement;
  let hand: "still" | "dragged" | "landing" = $state("still");
  /** The mark the bar was taken from. */
  let ghost = $state(0);
  /** The shift when the bar was taken. */
  let shiftBefore = 0;

  const place = (mark: number) => `${(mark / LAST) * 100}%`;

  // The trail, from the mark the bar leaves, shrinking to the one it comes to.
  let shown: number | undefined;
  $effect(() => {
    const from = shown;
    const to = rank;
    shown = to;
    if (from === undefined || from === to) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    trail.style.setProperty("--towards", to < from ? "to left" : "to right");
    trail.animate(
      [
        {
          left: place(Math.min(from, to)),
          width: place(Math.abs(to - from)),
        },
        { left: place(to), width: "0%" },
      ],
      { duration: 420, delay: 60, easing: "ease-out", fill: "backwards" },
    );
  });

  function take() {
    ghost = rank;
    shiftBefore = shift;
    hand = "dragged";
  }

  function drop() {
    if (hand === "dragged") hand = "landing";
  }

  // A finger that lands on the slider to scroll the page moves it at once; the browser then
  // cancels the gesture. The shift comes back, rather than the level: an end of the scale may
  // have been holding it.
  function giveBack() {
    if (hand === "dragged" && shift !== shiftBefore) onshift(shiftBefore);
    drop();
  }

  function backToSuggestion() {
    onshift(0);
    // The link goes away with the shift: the keyboard stays in the question.
    field.focus({ preventScroll: true });
  }
</script>

<svelte:window onpointerup={drop} onpointercancel={giveBack} />

<div class={["slider", hand]} style:--level={rank} style:--last={LAST}>
  <input
    bind:this={field}
    type="range"
    name="loot-level"
    min="0"
    max={LAST}
    step="1"
    value={rank}
    aria-labelledby="loot-level-title"
    aria-valuetext={card.name}
    onpointerdown={take}
    oninput={({ currentTarget }) =>
      onshift(shiftTo(stage, SEVERITIES[currentTarget.valueAsNumber]!))}
  />
  <div class="track" aria-hidden="true">
    <span class="thread"></span>
    {#each SEVERITIES as severity, mark (severity)}
      <span class="mark" style:left={place(mark)}></span>
    {/each}
    {#if hand === "dragged"}
      <span class="bar ghost" style:left={place(ghost)}></span>
    {/if}
    <span class="trail" bind:this={trail}></span>
    <span class="bar"></span>
  </div>
  <div class="ends" aria-hidden="true">
    <span>{texts.more}</span>
    <span>{texts.less}</span>
  </div>
</div>

<div class="card" aria-live="polite">
  <strong>{card.name}</strong>
  <span class="origin">
    {slider.changed
      ? texts.changed
      : fill(texts.suggested, { stage: stageName })}
  </span>
  <p>{card.hides}<br />{card.forWhom}</p>
  {#if kept}
    <p>{texts.ssf[kept]}</p>
  {/if}
  {#if slider.changed}
    <p>{texts.allMove}</p>
    <button type="button" onclick={backToSuggestion}>
      {fill(texts.back, { level: texts.levels[suggested].name })}
    </button>
  {/if}
</div>

<style>
  /* The bar slides to its level, and everything that follows it with it. */
  @property --shown {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }

  .slider {
    --shown: var(--level);

    position: relative;
    margin-top: var(--space-4);
    transition: --shown 0.28s var(--ease-slide);
  }

  .slider.dragged {
    transition-duration: 0.1s;
  }

  input {
    position: absolute;
    z-index: 1;
    top: 0;
    left: -2px;
    width: calc(100% + 4px);
    height: 40px;
    margin: 0;
    appearance: none;
    background: none;
    cursor: grab;
  }

  input:active {
    cursor: grabbing;
  }

  input:focus-visible {
    outline: none;
  }

  input::-webkit-slider-runnable-track {
    height: 40px;
  }

  input::-moz-range-track {
    height: 40px;
  }

  input::-webkit-slider-thumb {
    width: 4px;
    height: 40px;
    border: 0;
    appearance: none;
    background: none;
  }

  input::-moz-range-thumb {
    width: 4px;
    height: 40px;
    border: 0;
    background: none;
  }

  .track {
    position: relative;
    height: 40px;
  }

  .thread {
    position: absolute;
    top: 20px;
    right: 0;
    left: 0;
    height: 1px;
    background: var(--color-line);
  }

  .mark {
    position: absolute;
    top: 16px;
    width: 1px;
    height: 9px;
    margin-left: -0.5px;
    background: var(--color-accent);
  }

  .bar {
    position: absolute;
    top: 9px;
    left: calc(var(--shown) / var(--last) * 100%);
    width: 3px;
    height: 23px;
    margin-left: -1.5px;
    background: var(--color-accent);
  }

  .ghost {
    background: var(--color-text);
    opacity: 0.3;
  }

  .trail {
    position: absolute;
    top: 9px;
    width: 0;
    height: 23px;
    background: linear-gradient(
      var(--towards, to right),
      transparent,
      color-mix(in srgb, var(--color-accent) 30%, transparent)
    );
  }

  .landing .bar {
    animation: land 0.26s var(--ease-settle);
  }

  .dragged .bar:not(.ghost) {
    transform: scaleY(1.25);
  }

  @media (hover: hover) {
    input:hover + .track .bar:not(.ghost) {
      box-shadow: 0 0 14px var(--color-glow);
    }
  }

  input:focus-visible + .track .bar:not(.ghost) {
    background: var(--color-text);
    outline: 2px solid var(--color-focus);
    outline-offset: 3px;
  }

  .ends {
    display: flex;
    justify-content: space-between;
    margin-top: var(--space-1);
    color: var(--color-text-weak);
    font-size: var(--size-small);
  }

  .card {
    margin-top: var(--space-3);
    padding: var(--space-4);
    border-left: 2px solid var(--color-accent);
    background: var(--color-row);
  }

  .card strong {
    font-size: var(--size-question);
    font-weight: 700;
  }

  .origin {
    margin-left: var(--space-1);
    color: var(--color-text-weak);
    font-size: var(--size-label);
  }

  .card p {
    margin-top: var(--space-1);
    font-size: var(--size-answer);
  }

  /* 44 px to press with a finger, drawn as the one line of its words. */
  .card button {
    --around: 14px;

    margin-block: calc(var(--space-2) - var(--around)) calc(-1 * var(--around));
    padding: var(--around) 0;
    border: 0;
    background: none;
    color: var(--color-accent);
    font: 600 var(--size-small) / var(--line-heading) var(--font-text);
    cursor: pointer;
    transition: color var(--time-hover);
  }

  .card button:focus-visible {
    color: var(--color-text);
  }

  @media (hover: hover) {
    .card button:hover {
      color: var(--color-text);
    }
  }

  /* The high contrast of the system takes the grounds away, and they draw the whole slider. */
  @media (forced-colors: active) {
    .thread,
    .mark,
    .bar {
      background: canvastext;
      forced-color-adjust: none;
    }

    .bar:not(.ghost) {
      background: highlight;
    }
  }

  @keyframes land {
    from {
      transform: scaleY(1.25);
    }
  }
</style>
