/** Index items by ID; if IDs repeat, the last item wins. */
export function indexById<T extends { id: string }>(
  items: readonly T[],
): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}

/** Add or replace items by ID while preserving the order of existing IDs. */
export function upsertById<T extends { id: string }>(
  existing: readonly T[],
  updates: readonly T[],
): T[] {
  const items = indexById(existing);
  for (const item of updates) items.set(item.id, item);
  return Array.from(items.values());
}
