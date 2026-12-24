<!--
  Answers in words, one or several to choose. The native field stays, hidden from the eye alone:
  the keyboard and the screen readers use it.
-->
<script lang="ts" generics="Answer extends string">
  interface Props {
    /** `radio` for one answer, `checkbox` for several. */
    type: "radio" | "checkbox";
    /** The name of the question, shared by its fields. */
    name: string;
    answers: readonly Answer[];
    labels: Readonly<Record<Answer, string>>;
    chosen: readonly Answer[];
    disabled?: boolean;
    onchoose: (answer: Answer, chosen: boolean) => void;
  }

  const {
    type,
    name,
    answers,
    labels,
    chosen,
    disabled = false,
    onchoose,
  }: Props = $props();
</script>

<div class="choices">
  {#each answers as answer (answer)}
    <label>
      <input
        {type}
        {name}
        value={answer}
        checked={chosen.includes(answer)}
        {disabled}
        onchange={({ currentTarget }) =>
          onchoose(answer, currentTarget.checked)}
      />
      <span>{labels[answer]}</span>
    </label>
  {/each}
</div>

<style>
  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-3);
  }

  label {
    position: relative;
    cursor: pointer;
  }

  /* As large as what is drawn, so that the browser shows it whole when the focus comes. */
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  span {
    display: grid;
    place-items: center;
    min-height: var(--height-choice);
    padding-inline: var(--space-4);
    border: 1px solid var(--color-line);
    background: var(--color-background);
    font-size: var(--size-answer);
    font-weight: 600;
    transition: border-color var(--time-hover);
  }

  /* Under a mouse alone: a finger would leave the answer it has just taken off lit. */
  @media (hover: hover) {
    label:hover span {
      border-color: var(--color-text);
    }
  }

  input:checked + span {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--color-on-accent);
    font-weight: 700;
  }

  input:focus-visible + span {
    outline: 2px solid var(--color-focus);
    outline-offset: 3px;
  }

  label:has(:disabled) {
    cursor: not-allowed;
  }

  input:disabled + span {
    border-color: var(--color-line);
    opacity: 0.45;
  }

  /* The high contrast of the system takes the grounds away, and they tell what is chosen. */
  @media (forced-colors: active) {
    input:checked + span {
      background: highlight;
      color: highlighttext;
      forced-color-adjust: none;
    }
  }
</style>
