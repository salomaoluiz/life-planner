import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { GoalItemPanelEntity } from "@domain/entities/financial/GoalEntity";
import { ModalName } from "@screens/Navigation/models/modalPath";

type GoalEffect =
  | { amount: number; kind: "ahead" }
  | { amount: number; kind: "left" }
  | { kind: "complete" };

interface GoalRecordInput {
  amount: number;
  // The goal panel as JSON (the modals read it back with `parseGoalContext`).
  context: string;
  date: string;
  description: string;
  destination: { id: string; kind: "ACCOUNT" | "ASSET" };
  fromAccountId: string;
  inboxItemId: string;
  ownerId: string;
}

interface GoalRecordTarget {
  modal: ModalName;
  params: Record<string, string>;
}

// The record modals of a GOAL item (spec 168 FR 16): the transfer form (an account source) or the investment
// operation form (an asset source), both keeping the amount and the date when the user switches destination.
function buildGoalTarget(input: GoalRecordInput): GoalRecordTarget {
  const params: Record<string, string> = {
    goalAmount: String(input.amount),
    goalContext: input.context,
    goalDate: input.date,
    goalDescription: input.description,
    goalFromAccountId: input.fromAccountId,
    inboxItemId: input.inboxItemId,
    inboxSource: "@source/goal",
    ownerId: input.ownerId,
  };

  if (input.destination.kind === "ASSET") {
    return {
      modal: "investment_operation",
      params: { ...params, assetId: input.destination.id },
    };
  }

  return {
    modal: "add_new_transaction",
    params: { ...params, goalToAccountId: input.destination.id },
  };
}

// Quick amounts: what the item still asks, half of it and the whole month (positive and distinct).
function goalChips(
  goal: Pick<GoalItemPanelEntity, "needed">,
  itemAmount: number,
): number[] {
  const values = [itemAmount, Math.round(itemAmount / 2), goal.needed];

  return values.filter(
    (value, index) => value > 0 && values.indexOf(value) === index,
  );
}

// What recording `amount` does to the month item (the artifact's "Lançar" panel).
function goalEffect(
  goal: Pick<GoalItemPanelEntity, "cameIn" | "needed">,
  amount: number,
): GoalEffect {
  const left = goal.needed - goal.cameIn - amount;

  if (left > 0) {
    return { amount: left, kind: "left" };
  }
  if (left === 0) {
    return { kind: "complete" };
  }

  return { amount: -left, kind: "ahead" };
}

// The first modal of an item: its own destination (the first source of the goal), or the one the user picked.
function goalRecordTarget(
  item: InboxItemDTO,
  destination?: { id: string; kind: "ACCOUNT" | "ASSET" },
  keep?: { amount?: number; date?: string },
): GoalRecordTarget {
  const own =
    item.kind === "CONTRIBUTION"
      ? { id: item.assetId ?? "", kind: "ASSET" as const }
      : { id: item.toAccountId ?? "", kind: "ACCOUNT" as const };

  return buildGoalTarget({
    amount: keep?.amount ?? item.amount,
    context: JSON.stringify(item.goal ?? null),
    date: keep?.date ?? item.date,
    description: item.description,
    destination: destination ?? own,
    fromAccountId: item.accountId ?? "",
    inboxItemId: item.id,
    ownerId: item.ownerId,
  });
}

function parseGoalContext(value?: string): GoalItemPanelEntity | undefined {
  if (!value) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(value) as GoalItemPanelEntity | null;

    return parsed && typeof parsed.id === "string" ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export {
  buildGoalTarget,
  goalChips,
  goalEffect,
  goalRecordTarget,
  parseGoalContext,
};
export type { GoalEffect, GoalRecordInput, GoalRecordTarget };
