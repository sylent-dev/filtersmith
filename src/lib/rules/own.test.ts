// The blocks Filtersmith adds, told from NeverSink's by their header.
import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { isOwnBlock, OWN_BLOCK } from "./own";

describe("isOwnBlock", () => {
  it("tells a block Filtersmith added from one of NeverSink's", () => {
    const [shown, , hidden, , neversink, , comment] = parseFilter(
      [
        `Show${OWN_BLOCK}rare of the build (weapons)`,
        "\tRarity Rare",
        "",
        `Hide${OWN_BLOCK}gear the build doesn't use (weapons)`,
        "\tRarity Rare",
        "",
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        "\tRarity Rare",
        "",
        "# Filtersmith: a note",
      ].join("\n"),
    ).entries;
    expect(isOwnBlock(shown)).toBe(true);
    expect(isOwnBlock(hidden)).toBe(true);
    expect(isOwnBlock(neversink)).toBe(false);
    expect(isOwnBlock(comment)).toBe(false);
  });

  it("writes the mark as a comment of the header", () => {
    expect(OWN_BLOCK).toBe(" # Filtersmith: ");
  });
});
