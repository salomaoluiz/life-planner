import {
  SettlementFinanceMode,
  TripSettlement,
} from "@domain/entities/travel/TripSettlementEntities";
import { SplitGroup } from "@domain/entities/travel/TripSplitEntities";

import { groupName } from "./splitModel";

// What the chips of a settlement row say (spec 160 FR 21).
export type SettlementChip =
  | "finance"
  | "internal"
  | "linked"
  | "tripOnly"
  | "waived";

const HOUSEHOLD = "HOUSEHOLD";
const SMALL_DEBT_CENTS = 100;

export function chipsOf(settlement: TripSettlement): SettlementChip[] {
  const chips: SettlementChip[] = [];

  if (settlement.kind === "WAIVED") {
    chips.push("waived");
  } else if (settlement.financeMode === "CREATE") {
    chips.push("finance");
  } else if (settlement.financeMode === "LINK") {
    chips.push("linked");
  } else {
    chips.push("tripOnly");
  }
  if (settlement.internal) {
    chips.push("internal");
  }

  return chips;
}

// Spec 160 FR 6: which side the household is on decides whether Finances can take the payment and in which direction.
export function financeDirection(
  from: string,
  to: string,
): "IN" | "none" | "OUT" {
  if (to === HOUSEHOLD) {
    return "IN";
  }

  return from === HOUSEHOLD ? "OUT" : "none";
}

export function financeModesFor(
  from: string,
  to: string,
  waived: boolean,
): SettlementFinanceMode[] {
  return waived || financeDirection(from, to) === "none"
    ? ["NONE"]
    : ["CREATE", "LINK", "NONE"];
}

export function isOpen(group: SplitGroup): boolean {
  return group.net !== 0;
}

// The leftover the UI offers to waive in one tap (spec 160 FR 17: "Waive" under R$ 1).
export function isSmallDebt(group: SplitGroup): boolean {
  return group.net < 0 && -group.net < SMALL_DEBT_CENTS;
}

// "Ana e Pedro": the label of a group key (the household is "Us"); a group that left the trip has no label.
export function labelOfKey(
  key: null | string,
  groups: SplitGroup[],
  nameOf: (travelerId: string) => string,
  householdLabel: string,
): string {
  const group = groups.find((candidate) => candidate.key === key);

  return group ? groupName(group, nameOf, householdLabel) : "";
}
