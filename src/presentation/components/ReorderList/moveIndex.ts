// The new position of a row dragged `deltaRows` whole rows (negative = up), kept inside the list.
export function moveIndex(
  from: number,
  deltaRows: number,
  length: number,
): number {
  return Math.min(Math.max(from + deltaRows, 0), Math.max(length - 1, 0));
}

// The list with the row at `from` moved to `to`; the same list when nothing moves.
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= items.length) {
    return items;
  }

  const next = [...items];
  const [item] = next.splice(from, 1);

  next.splice(to, 0, item);

  return next;
}
