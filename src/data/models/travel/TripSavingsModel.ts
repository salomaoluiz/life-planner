import {
  SavingsGoal,
  SavingsGoalResult,
  SavingsGoalState,
  SavingsSource,
  SavingsSourceCandidates,
  SavingsSourceKind,
  SavingsTransfer,
} from "@domain/entities/travel/TripSavingsEntities";

type Json = Record<string, unknown>;

// Spec 161 section 7: amounts in cents, percents in basis points, money data is never cached by the client alone.
class TripSavingsModel {
  static toCandidates(data: Json): SavingsSourceCandidates {
    return {
      accounts: ((data.accounts as Json[]) ?? []).map((item) => ({
        balance: Number(item.balance),
        currency: item.currency as string,
        id: item.id as string,
        name: item.name as string,
        type: item.type as string,
      })),
      assets: ((data.assets as Json[]) ?? []).map((item) => ({
        assetClass: item.assetClass as string,
        id: item.id as string,
        name: item.name as string,
        value: Number(item.value),
      })),
    };
  }

  static toGoal(data: Json): SavingsGoal {
    const result = data.result as Json | null;
    const previous = data.previousMonth as Json | null;
    const transfer = data.transfer as Json | null;

    return {
      alreadyPaid: Number(data.alreadyPaid),
      deadline: data.deadline as string,
      followBudget: data.followBudget === true,
      id: data.id as string,
      left: Number(data.left),
      monthsLeft: data.monthsLeft == null ? null : Number(data.monthsLeft),
      percentBp: Number(data.percentBp),
      perMonth: data.perMonth == null ? null : Number(data.perMonth),
      previousMonth: previous
        ? { needed: Number(previous.needed), saved: Number(previous.saved) }
        : null,
      readOnly: data.readOnly === true,
      result: result
        ? {
            alreadyPaid: Number(result.alreadyPaid),
            at: result.at as string,
            percentBp: Number(result.percentBp),
            saved: Number(result.saved),
            total: Number(result.total),
          }
        : null,
      saved: Number(data.saved),
      sources: ((data.sources as Json[]) ?? []).map((item) =>
        TripSavingsModel.toSource(item),
      ),
      state: data.state as SavingsGoalState,
      target: Number(data.target),
      targetSource: data.targetSource === "BUDGET" ? "BUDGET" : "FIXED",
      thisMonth: data.thisMonth == null ? null : Number(data.thisMonth),
      transfer: transfer ? TripSavingsModel.toTransfer(transfer) : null,
    };
  }

  static toResult(data: Json): SavingsGoalResult {
    const goal = data.goal as Json | null;

    return {
      goal: goal ? TripSavingsModel.toGoal(goal) : null,
      readOnly: data.readOnly === true,
      transferUnlinked: data.transferUnlinked === true,
    };
  }

  // The `PUT` body: the sources in the order shown; the target only when the goal does not follow the budget.
  static toSaveBody(params: {
    deadline: string;
    followBudget: boolean;
    sources: {
      capAmount: null | number;
      id: string;
      kind: SavingsSourceKind;
    }[];
    targetAmount: null | number;
  }): Json {
    return {
      deadline: params.deadline,
      followBudget: params.followBudget,
      sources: params.sources.map((source) => ({
        ...(source.kind === "ACCOUNT"
          ? { accountId: source.id }
          : { assetId: source.id }),
        capAmount: source.capAmount,
        kind: source.kind,
      })),
      targetAmount: params.followBudget ? null : params.targetAmount,
    };
  }

  static toSource(data: Json): SavingsSource {
    return {
      accountId: optionalString(data.accountId),
      accountType: optionalString(data.accountType),
      archived: data.archived === true,
      assetClass: optionalString(data.assetClass),
      assetId: optionalString(data.assetId),
      cap: data.cap == null ? null : Number(data.cap),
      counted: Number(data.counted),
      currency: optionalString(data.currency),
      id: data.id as string,
      kind: data.kind as SavingsSourceKind,
      name: data.name as string,
      rateMissing: data.rateMissing === true,
      value: Number(data.value),
      valueKind: optionalString(data.valueKind),
    };
  }

  static toTransfer(data: Json): SavingsTransfer {
    return {
      amount: Number(data.amount),
      belowNeed: data.belowNeed == null ? null : data.belowNeed === true,
      dayOfMonth: Number(data.dayOfMonth),
      endDate: typeof data.endDate === "string" ? data.endDate : null,
      fromAccountName: data.fromAccountName as string,
      nextTransferId:
        typeof data.nextTransferId === "string" ? data.nextTransferId : null,
      recurrenceId: data.recurrenceId as string,
      toAccountName: data.toAccountName as string,
    };
  }
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default TripSavingsModel;
