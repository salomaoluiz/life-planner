// Spec 170 FR 17-21: the small rules behind the "Data to answer" panel, kept out of the components.

// "Near the limit" = the room left is under this share of the limit (spec 170 section 13).
export const NEAR_LIMIT_RATIO = 0.2;
// The bar is drawn on a scale a bit wider than the limit, so the tick sits inside it and a share over the limit shows.
const SCALE_OVER_LIMIT = 1.25;

export interface LimitBarModel {
  // 0..1 share of the track filled.
  progress: number;
  // 0..1 position of the limit tick, undefined without a limit.
  tick: number | undefined;
}

export type LimitKind = "near" | "none" | "ok" | "over";

// 100.0 for 10000 bp: the share as a fraction for the formatters.
export function bpFraction(bp: number): number {
  return bp / 10000;
}

// The class limit exists only with a target; the sector rows with no sector never get the "same sector" mark.
export function hasSector(name: null | string): name is string {
  return name !== null && name.trim() !== "";
}

// The local calendar day of an ISO instant equals `today` (`YYYY-MM-DD`).
export function isLocalDay(iso: string, today: string): boolean {
  return localDayOf(iso) === today;
}

export function limitBar(
  currentBp: null | number,
  maxBp: null | number,
): LimitBarModel {
  const current = currentBp ?? 0;

  if (maxBp === null) {
    return { progress: Math.min(1, current / 10000), tick: undefined };
  }

  const scale = Math.max(maxBp * SCALE_OVER_LIMIT, current);

  return { progress: current / scale, tick: maxBp / scale };
}

// `none` without a limit or a share; `over` above the limit; `near` when the room is under 20% of the limit.
export function limitKind(
  currentBp: null | number,
  maxBp: null | number,
): LimitKind {
  if (maxBp === null || currentBp === null) {
    return "none";
  }
  if (currentBp > maxBp) {
    return "over";
  }

  return (maxBp - currentBp) / maxBp < NEAR_LIMIT_RATIO ? "near" : "ok";
}

// The local calendar day (`YYYY-MM-DD`) of an ISO instant, the day the user sees.
export function localDayOf(iso: string): string {
  const date = new Date(iso);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}
