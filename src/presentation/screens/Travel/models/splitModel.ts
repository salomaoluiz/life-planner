import {
  SplitGroup,
  SplitItem,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";

// What the row of an item says about its state (the chip of the list and of the detail).
export type ChipKind = "guest" | "ours" | "shared" | "undecided";

export type NetTone = "owe" | "receive" | "zero";

// FR 22: the section exists only when the API says so; an off split shows the prompt, an all-zero one "no one owes".
export type SplitMode = "hidden" | "off" | "on";

export function actionOf(item: SplitItem): "edit" | "split" {
  return item.state === "UNDECIDED" ? "split" : "edit";
}

export function allZero(split: TripSplit): boolean {
  return split.groups.every((group) => group.net === 0);
}

export function chipKind(item: SplitItem): ChipKind {
  if (item.target.kind === "GUEST_EXPENSE") {
    return "guest";
  }
  if (item.state === "SHARED") {
    return "shared";
  }

  return item.state === "OURS" ? "ours" : "undecided";
}

// Spec 159 FR 1: the household is "Us", a stored guest group has its name, a solo guest is the traveler's name.
export function groupName(
  group: SplitGroup,
  nameOf: (travelerId: string) => string,
  householdLabel: string,
): string {
  if (group.key === "HOUSEHOLD") {
    return householdLabel;
  }

  return group.name ?? nameOf(group.travelerIds[0]);
}

export function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}
export function netTone(net: number): NetTone {
  if (net > 0) {
    return "receive";
  }

  return net < 0 ? "owe" : "zero";
}

// "Ana e Pedro owe R$ 940": the verb agrees with the number of people of the group.
export function owesVerbKey(group: SplitGroup): "net.owe" | "net.owes" {
  return group.travelerIds.length > 1 ? "net.owes" : "net.owe";
}

export function peopleNames(
  group: SplitGroup,
  nameOf: (travelerId: string) => string,
): string {
  return group.travelerIds.map(nameOf).join(", ");
}
export function splitMode(split: TripSplit | undefined): SplitMode {
  if (!split?.available) {
    return "hidden";
  }

  return split.enabled ? "on" : "off";
}
