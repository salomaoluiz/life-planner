// Spec 176 FR 1: the weight of a family task, 1 (very light) to 5 (very heavy), default 2.
export const ROUTINE_WEIGHT = { DEFAULT: 2, MAX: 5, MIN: 1 } as const;

export const ROUTINE_WEIGHTS: readonly number[] = [1, 2, 3, 4, 5];

export function isValidWeight(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= ROUTINE_WEIGHT.MIN &&
    value <= ROUTINE_WEIGHT.MAX
  );
}
