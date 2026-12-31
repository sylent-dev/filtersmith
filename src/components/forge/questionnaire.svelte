<!--
  The nine questions (specs.md, The questionnaire), in three groups. It shows the answers of a
  profile and says what the player changes; the profile itself is held by filter-forge.svelte.
-->
<script lang="ts">
  import type { NamesOf } from "../../lib/items/names";
  import { withClass } from "../../lib/profile/classes";
  import {
    CLASSES,
    DEFENCES,
    ECONOMIES,
    keptInSsf,
    MAIN_HAND_WEAPONS,
    OFF_HAND_WEAPONS,
    showsCraftBases,
    themeOf,
    WEAPONS,
    withAnswer,
    type Profile,
    type Weapon,
  } from "../../lib/profile/profile";
  import {
    lootLevelOf,
    placeOf,
    STAGES,
    type StageId,
  } from "../../lib/profile/stages";
  import { THEME_IDS } from "../../lib/themes/theme";
  import Choices from "./choices.svelte";
  import CurrencyLevels from "./currency-levels.svelte";
  import GameImage from "./game-image.svelte";
  import GroupHeading from "./group-heading.svelte";
  import LootLevel from "./loot-level.svelte";
  import Question from "./question.svelte";
  import type { ForgeTexts } from "./texts";
  import ThemeSample from "./theme-sample.svelte";
  import Tiles from "./tiles.svelte";

  interface Props {
    texts: ForgeTexts;
    profile: Profile;
    /** The names of the currencies in the language of the page. */
    namesOf: NamesOf;
    onanswer: (answers: Partial<Profile>) => void;
  }

  const { texts, profile, namesOf, onanswer }: Props = $props();

  const YES_NO = ["yes", "no"] as const;

  const STAGE_IMAGES: Readonly<Record<StageId, string>> = {
    "acts-1-to-3": "acts-1-3",
    "acts-4-to-6": "acts-4-6",
    "maps-tier-1-to-5": "tier-1-5",
    "maps-tier-6-to-10": "tier-6-10",
    "maps-tier-11-to-14": "tier-11-14",
    "maps-tier-15-up": "tier-15-up",
  };

  /** The loot level of the filter of each stage, in the words of the page. */
  const levels = $derived(
    Object.fromEntries(
      STAGES.map(({ id }) => [
        id,
        texts.lootLevel.levels[lootLevelOf(id, profile.lootShift)].name,
      ]),
    ) as Record<StageId, string>,
  );
  const isSsf = $derived(profile.economy === "ssf");
</script>

{#snippet stageImage(stage: StageId)}
  {#if placeOf(stage) === "maps"}
    <span class="waystone"><GameImage name={STAGE_IMAGES[stage]} /></span>
  {:else}
    <GameImage name={STAGE_IMAGES[stage]} />
  {/if}
{/snippet}

<!-- One sentence a line. -->
{#snippet stageHint()}
  {#each texts.stage.hint as sentence, index (index)}
    {#if index > 0}<br />{/if}{sentence}
  {/each}
{/snippet}

{#snippet weapons(label: string, answers: readonly Weapon[])}
  <h4>{label}</h4>
  <Tiles
    kind="gear"
    type="checkbox"
    name="weapons"
    {answers}
    labels={texts.weapons.answers}
    chosen={profile.weapons}
    columns={7}
    phoneColumns={4}
    onchoose={(weapon, chosen) =>
      onanswer({
        weapons: withAnswer(WEAPONS, profile.weapons, weapon, chosen),
      })}
  >
    {#snippet art(weapon)}<GameImage name={weapon} />{/snippet}
  </Tiles>
{/snippet}

<section>
  <GroupHeading title={texts.groups.character} />

  <!-- Question 8 stands with question 1: its slider moves the levels said under the stages. -->
  <Question id="stage" title={texts.stage.title} hint={stageHint}>
    <Tiles
      kind="stages"
      type="radio"
      name="stage"
      answers={STAGES.map(({ id }) => id)}
      labels={texts.stage.answers}
      details={levels}
      chosen={[profile.stage]}
      columns={6}
      phoneColumns={3}
      art={stageImage}
      onchoose={(stage) => onanswer({ stage })}
    />
    <LootLevel
      texts={texts.lootLevel}
      stage={profile.stage}
      stageName={texts.stage.answers[profile.stage]}
      shift={profile.lootShift}
      kept={keptInSsf(profile)}
      onshift={(lootShift) => onanswer({ lootShift })}
    />
  </Question>

  <Question id="classes" title={texts.classes.title} hint={texts.classes.hint}>
    <Tiles
      kind="portraits"
      type="checkbox"
      name="classes"
      answers={CLASSES}
      labels={texts.classes.answers}
      chosen={profile.classes}
      columns={5}
      phoneColumns={3}
      onchoose={(name, chosen) => onanswer(withClass(profile, name, chosen))}
    >
      {#snippet art(name)}<GameImage name="class-{name}" />{/snippet}
    </Tiles>
  </Question>

  <Question id="weapons" title={texts.weapons.title} hint={texts.weapons.hint}>
    {@render weapons(texts.weapons.mainHand, MAIN_HAND_WEAPONS)}
    {@render weapons(texts.weapons.offHand, OFF_HAND_WEAPONS)}
  </Question>

  <Question
    id="defences"
    title={texts.defences.title}
    hint={texts.defences.hint}
  >
    <Choices
      type="checkbox"
      name="defences"
      answers={DEFENCES}
      labels={texts.defences.answers}
      chosen={profile.defences}
      onchoose={(defence, chosen) =>
        onanswer({
          defences: withAnswer(DEFENCES, profile.defences, defence, chosen),
        })}
    />
  </Question>
</section>

<section>
  <GroupHeading title={texts.groups.loot} weapon="blade-fire" />

  <Question id="economy" title={texts.economy.title} hint={texts.economy.hint}>
    <Choices
      type="radio"
      name="economy"
      answers={ECONOMIES}
      labels={texts.economy.answers}
      chosen={[profile.economy]}
      onchoose={(economy) => onanswer({ economy })}
    />
  </Question>

  <!-- In SSF, turned off on « Yes »; the answer given in trade is kept (specs.md, Trade or SSF). -->
  <Question
    id="craft"
    title={texts.craft.title}
    hint={isSsf ? texts.craft.hintSsf : texts.craft.hint}
  >
    <Choices
      type="radio"
      name="craft"
      answers={YES_NO}
      labels={texts.craft.answers}
      chosen={[showsCraftBases(profile) ? "yes" : "no"]}
      disabled={isSsf}
      onchoose={(answer) => onanswer({ craft: answer === "yes" })}
    />
  </Question>

  <Question
    id="currencies"
    title={texts.currencies.title}
    hint={texts.currencies.hint}
  >
    <CurrencyLevels
      texts={texts.currencies}
      {profile}
      {namesOf}
      onchoose={(currencies) => onanswer({ currencies })}
    />
  </Question>
</section>

<section>
  <GroupHeading title={texts.groups.look} weapon="blade-frost" />

  <Question id="theme" title={texts.theme.title} hint={texts.theme.hint}>
    <Tiles
      kind="themes"
      type="radio"
      name="theme"
      answers={THEME_IDS}
      labels={texts.theme.answers}
      chosen={[profile.theme]}
      columns={3}
      phoneColumns={3}
      onchoose={(theme) => onanswer({ theme })}
    >
      {#snippet art(id)}
        <ThemeSample theme={themeOf({ theme: id })} drops={texts.theme.drops} />
      {/snippet}
    </Tiles>
  </Question>
</section>

<style>
  section {
    padding-top: var(--space-8);
  }

  /* Room for the weapon behind the title of the group (docs/branding.md). */
  section + section {
    margin-top: var(--space-20);
  }

  h4 {
    margin: var(--space-4) 0 0;
    color: var(--color-text-weak);
    font-size: var(--size-small);
    font-weight: 600;
    line-height: var(--line-tight);
  }
</style>
