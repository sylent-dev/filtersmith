// Whether two parsed filters, or two pieces of them, are the same tree: the check of a tree built
// or changed by hand, which must read back from its text as itself (syntax.ts). The generator
// runs it on every file it gives (generate.ts).
//
// The comparison follows the data, not the types of syntax.ts: a field added to a line later is
// compared with no change here, where a list of the fields would quietly leave it out.

/**
 * The same plain data: the same texts, numbers and booleans, in arrays of the same length and
 * objects of the same fields. A field that is missing and a field that holds nothing differ.
 */
export function sameTree(one: unknown, other: unknown): boolean {
  if (one === other) return true;
  if (!isObject(one) || !isObject(other)) return false;
  if (Array.isArray(one) || Array.isArray(other)) {
    return (
      Array.isArray(one) &&
      Array.isArray(other) &&
      one.length === other.length &&
      one.every((item, index) => sameTree(item, other[index]))
    );
  }
  const fields = Object.keys(one);
  return (
    fields.length === Object.keys(other).length &&
    fields.every(
      (field) =>
        Object.hasOwn(other, field) && sameTree(one[field], other[field]),
    )
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
