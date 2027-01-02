import { TranslationKeys } from "@presentation/i18n/types";

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// "Ana", "Ana or Carla": the other accepted members who can confirm (joined with the locale list).
export function confirmerNames(names: string[], languageTag: string): string {
  return new Intl.ListFormat(languageTag, {
    style: "short",
    type: "disjunction",
  }).format(names);
}

// The math lines of the right column: what is available, the reward, and what stays available after the reservation.
export function redeemLines(
  available: number,
  points: number,
  t: Translate,
  format: Intl.NumberFormat,
): string[] {
  return [
    `• ${t("routines.points.redeem.available")}: ${format.format(available)}`,
    `• ${t("routines.points.redeem.cost")}: −${format.format(points)}`,
    `• ${t("routines.points.redeem.after")}: ${format.format(available - points)}`,
  ];
}
