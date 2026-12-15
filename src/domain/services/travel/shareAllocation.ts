import { ShareMode } from "@domain/entities/travel/TripSplitEntities";

export interface AllocationInput {
  amount: number;
  mode: ShareMode;
  // The travelers of the payer's group: leftover cents go to them first.
  payerGroupTravelerIds: string[];
  people: AllocationPerson[];
}

export interface AllocationPerson {
  amount?: null | number;
  // Position of the traveler on the trip: the extra cents follow it.
  position: number;
  travelerId: string;
  weight?: null | number;
}

export interface Distribution {
  done: number;
  left: number;
  state: "left" | "ok" | "over";
}

// Spec 159 FR 9 (same algorithm as the server, so the modal shows what will be stored): the amount split in cents by the
// largest-remainder method; typed amounts that close are the parts, otherwise they act as weights.
export function allocate(
  input: AllocationInput,
): { part: number; travelerId: string }[] {
  const ordered = [...input.people].sort((a, b) => a.position - b.position);

  if (ordered.length === 0) {
    return [];
  }

  if (
    input.mode === "AMOUNTS" &&
    ordered.reduce((sum, person) => sum + (person.amount ?? 0), 0) ===
      input.amount
  ) {
    return ordered.map((person) => ({
      part: person.amount ?? 0,
      travelerId: person.travelerId,
    }));
  }

  const weights = ordered.map((person) => weightOf(input.mode, person));
  const total = weights.reduce((sum, weight) => sum + weight, 0);

  if (total === 0) {
    return ordered.map((person) => ({
      part: 0,
      travelerId: person.travelerId,
    }));
  }

  const sign = input.amount < 0 ? -1 : 1;
  const absolute = Math.abs(input.amount);
  const exact = weights.map((weight) => (absolute * weight) / total);
  const parts = exact.map((value) => Math.floor(value));
  let left = absolute - parts.reduce((sum, part) => sum + part, 0);
  const payerGroup = new Set(input.payerGroupTravelerIds);
  const ranking = exact
    .map((value, index) => ({ fraction: value - Math.floor(value), index }))
    .sort((a, b) => {
      if (Math.abs(a.fraction - b.fraction) > 1e-9) {
        return b.fraction - a.fraction;
      }

      const aPayer = payerGroup.has(ordered[a.index].travelerId) ? 0 : 1;
      const bPayer = payerGroup.has(ordered[b.index].travelerId) ? 0 : 1;

      return aPayer - bPayer || a.index - b.index;
    });

  for (const { index } of ranking) {
    if (left === 0) {
      break;
    }

    parts[index] += 1;
    left -= 1;
  }

  return ordered.map((person, index) => ({
    part: parts[index] === 0 ? 0 : sign * parts[index],
    travelerId: person.travelerId,
  }));
}

// Spec 159 FR 8, section 8: the bar of the modal ("Distributed", "Left to distribute", "Over the total"). Only the
// AMOUNTS mode can fail to close; the other modes always distribute everything.
export function distribution(
  amount: number,
  mode: ShareMode,
  people: Pick<AllocationPerson, "amount">[],
): Distribution {
  if (mode !== "AMOUNTS") {
    return { done: amount, left: 0, state: "ok" };
  }

  const done = people.reduce((sum, person) => sum + (person.amount ?? 0), 0);

  if (done === amount) {
    return { done, left: 0, state: "ok" };
  }

  return done < amount
    ? { done, left: amount - done, state: "left" }
    : { done, left: amount - done, state: "over" };
}

function weightOf(mode: ShareMode, person: AllocationPerson): number {
  if (mode === "WEIGHTS") {
    return person.weight ?? 1;
  }
  if (mode === "AMOUNTS") {
    return person.amount ?? 0;
  }

  return 1;
}
