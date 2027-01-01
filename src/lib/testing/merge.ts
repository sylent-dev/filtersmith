// The lines of a report that differ by one field alone, written as one (compare-blocks.ts,
// compare-items.ts): the same change in seven files, or of twenty items, is read once.

/** The records that are the same but for `field`, as one that holds all their values of it. */
export function mergeBy<
  Field extends string,
  One extends Readonly<Record<Field, readonly string[]>>,
>(records: readonly One[], field: Field): One[] {
  const merged = new Map<string, { record: One; values: Set<string> }>();
  for (const record of records) {
    const key = JSON.stringify({ ...record, [field]: null });
    const known = merged.get(key);
    if (known) for (const value of record[field]) known.values.add(value);
    else merged.set(key, { record, values: new Set(record[field]) });
  }
  return [...merged.values()].map(({ record, values }) => ({
    ...record,
    [field]: [...values],
  }));
}
