// The profile in JSON a command is given (scripts/generate-filters.ts, scripts/compare-base.ts),
// and the message of what stops it.

type Profile = import("../src/lib/profile/profile.ts").Profile;

/**
 * The profile the command is given, or nothing without an argument. `readProfile` never throws
 * and leaves out what it doesn't know, for the storage of a browser; here, an answer left out
 * would write files without a rule the owner asked for, so it stops the run.
 */
export function profileOf(
  argument: string | undefined,
  readProfile: (value: unknown) => Profile,
): Profile | undefined {
  if (argument === undefined) return undefined;
  let given: unknown;
  try {
    given = JSON.parse(argument);
  } catch (error) {
    throw new Error(`The profile isn't JSON: ${messageOf(error)}`, {
      cause: error,
    });
  }
  if (typeof given !== "object" || given === null || Array.isArray(given))
    throw new Error("The profile isn't an object of answers");
  const profile = readProfile(given);
  const read = profile as unknown as Record<string, unknown>;
  for (const [question, answer] of Object.entries(given)) {
    const kept = read[question];
    // Objects: compared as JSON, the items in the order of the list, the currencies in any.
    const same =
      question === "items"
        ? JSON.stringify(kept) === JSON.stringify(answer)
        : question === "currencies"
          ? sorted(kept) === sorted(answer)
          : Array.isArray(answer)
            ? Array.isArray(kept) &&
              answer.every((one: unknown) => kept.includes(one))
            : kept === answer;
    if (!same)
      throw new Error(
        `Not an answer of the questionnaire: ${JSON.stringify({ [question]: answer })}`,
      );
  }
  return profile;
}

/** The answers of an object as one text, whatever their order. */
function sorted(answers: unknown): string {
  return JSON.stringify(Object.entries(answers ?? {}).sort());
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
