import {
  RoutineHomePoints,
  RoutinePointsGoal,
  RoutinePointsLedgerItem,
  RoutinePointsLedgerPage,
  RoutinePointsMember,
  RoutinePointsOverview,
  RoutinePointsRequest,
  RoutineRedemption,
  RoutineRedemptionPerson,
  RoutineRedemptionStatus,
  RoutineReward,
} from "@domain/entities/routine/RoutinePointsEntities";

type Json = Record<string, unknown>;

const STATUSES: RoutineRedemptionStatus[] = [
  "CANCELLED",
  "CONFIRMED",
  "REFUSED",
  "REQUESTED",
];

// Spec 189 section 7: the points reads and writes. Defensive: numbers are coerced, omitted fields stay absent (the API
// never sends null) and missing lists are empty. When the family has points off only `familyId`, `enabled`, `readOnly`
// and the table come.
class RoutinePointsModel {
  static toGoal(data: unknown): RoutinePointsGoal | undefined {
    if (data === null || typeof data !== "object") {
      return undefined;
    }

    const value = data as Json;
    const by = optionalText(value.updatedByName);

    return {
      earned: num(value.earned),
      months: list(value.months).map((month) => ({
        earned: num(month.earned),
        month: text(month.month),
      })),
      points: num(value.points),
      reached: value.reached === true,
      reward: text(value.reward),
      ...(by ? { updatedByName: by.value } : {}),
    };
  }

  static toHomePoints(data: unknown): RoutineHomePoints | undefined {
    if (data === null || typeof data !== "object") {
      return undefined;
    }

    const value = data as Json;

    return {
      families: list(value.families).map((family) => {
        const goal = family.goal as Json | undefined;

        return {
          familyId: text(family.familyId),
          ...(goal && typeof goal === "object"
            ? {
                goal: {
                  earned: num(goal.earned),
                  points: num(goal.points),
                  reached: goal.reached === true,
                  reward: text(goal.reward),
                },
              }
            : {}),
        };
      }),
      requestsToAnswer: num(value.requestsToAnswer),
    };
  }

  static toLedger(data: Json): RoutinePointsLedgerPage {
    const summary = data.summary as Json | undefined;

    return {
      items: list(data.items)
        .map((item) => RoutinePointsModel.toLedgerItem(item))
        .filter((item): item is RoutinePointsLedgerItem => item !== null),
      ...(typeof data.nextCursor === "string"
        ? { nextCursor: data.nextCursor }
        : {}),
      ...(summary && typeof summary === "object"
        ? {
            summary: {
              earned: num(summary.earned),
              reserved: num(summary.reserved),
              spent: num(summary.spent),
            },
          }
        : {}),
    };
  }

  // An unknown kind is dropped (an older app never crashes on a newer line).
  static toLedgerItem(data: Json): null | RoutinePointsLedgerItem {
    if (data.kind === "EARNED") {
      const covered = optionalText(data.coveredUserName);

      return {
        ...(covered ? { coveredUserName: covered.value } : {}),
        date: text(data.date),
        kind: "EARNED",
        points: num(data.points),
        routineName: text(data.routineName),
        taskId: text(data.taskId),
        taskName: text(data.taskName),
        ...(typeof data.weight === "number" ? { weight: data.weight } : {}),
      };
    }

    if (data.kind === "REDEMPTION") {
      const by = optionalText(data.resolvedByName);

      return {
        date: text(data.date),
        kind: "REDEMPTION",
        points: num(data.points),
        ...(by ? { resolvedByName: by.value } : {}),
        rewardName: text(data.rewardName),
        status: statusOf(data.status),
      };
    }

    return null;
  }

  static toMember(data: Json): RoutinePointsMember {
    return {
      available: num(data.available),
      balance: num(data.balance),
      earnedThisMonth: num(data.earnedThisMonth),
      isMe: data.isMe === true,
      name: text(data.name),
      reserved: num(data.reserved),
      userId: text(data.userId),
    };
  }

  static toOverview(data: Json): RoutinePointsOverview {
    const table = (data.pointsByWeight ?? {}) as Record<string, unknown>;
    const goal = RoutinePointsModel.toGoal(data.goal);

    return {
      enabled: data.enabled === true,
      ...(typeof data.enabledAt === "string"
        ? { enabledAt: data.enabledAt }
        : {}),
      familyId: text(data.familyId),
      ...(goal ? { goal } : {}),
      members: list(data.members).map((member) =>
        RoutinePointsModel.toMember(member),
      ),
      pointsByWeight: Object.fromEntries(
        Object.entries(table).map(([weight, points]) => [weight, num(points)]),
      ),
      readOnly: data.readOnly === true,
      requests: list(data.requests).map((request) =>
        RoutinePointsModel.toRequest(request),
      ),
      rewards: list(data.rewards).map((reward) =>
        RoutinePointsModel.toReward(reward),
      ),
      ...(typeof data.today === "string" ? { today: data.today } : {}),
    };
  }

  static toPerson(data: unknown): RoutineRedemptionPerson {
    const value = (data ?? {}) as Json;

    return { id: text(value.id), name: text(value.name) };
  }

  static toRedemption(data: Json): RoutineRedemption {
    const note = optionalText(data.note);
    const reason = optionalText(data.refuseReason);

    return {
      createdAt: text(data.createdAt),
      id: text(data.id),
      ...(note ? { note: note.value } : {}),
      points: num(data.points),
      ...(reason ? { refuseReason: reason.value } : {}),
      requestedBy: RoutinePointsModel.toPerson(data.requestedBy),
      ...(data.resolution === "MEMBER_LEFT"
        ? { resolution: "MEMBER_LEFT" as const }
        : {}),
      ...(typeof data.resolvedAt === "string"
        ? { resolvedAt: data.resolvedAt }
        : {}),
      ...(data.resolvedBy
        ? { resolvedBy: RoutinePointsModel.toPerson(data.resolvedBy) }
        : {}),
      ...(typeof data.rewardId === "string" ? { rewardId: data.rewardId } : {}),
      rewardName: text(data.rewardName),
      status: statusOf(data.status),
    };
  }

  static toRequest(data: Json): RoutinePointsRequest {
    const note = optionalText(data.note);

    return {
      canCancel: data.canCancel === true,
      canConfirm: data.canConfirm === true,
      createdAt: text(data.createdAt),
      id: text(data.id),
      ...(note ? { note: note.value } : {}),
      points: num(data.points),
      requestedBy: RoutinePointsModel.toPerson(data.requestedBy),
      ...(typeof data.rewardId === "string" ? { rewardId: data.rewardId } : {}),
      rewardName: text(data.rewardName),
    };
  }

  static toReward(data: Json): RoutineReward {
    const description = optionalText(data.description);

    return {
      ...(description ? { description: description.value } : {}),
      id: text(data.id),
      name: text(data.name),
      points: num(data.points),
    };
  }
}

function list(data: unknown): Json[] {
  return Array.isArray(data) ? (data as Json[]) : [];
}

function num(data: unknown): number {
  const value = Number(data ?? 0);

  return Number.isFinite(value) ? value : 0;
}

function optionalText(data: unknown): undefined | { value: string } {
  return typeof data === "string" && data !== "" ? { value: data } : undefined;
}

// An unknown status reads as REQUESTED (the only one the UI can still act on, so it never hides a request).
function statusOf(data: unknown): RoutineRedemptionStatus {
  return STATUSES.includes(data as RoutineRedemptionStatus)
    ? (data as RoutineRedemptionStatus)
    : "REQUESTED";
}

function text(data: unknown): string {
  return typeof data === "string" ? data : "";
}

export default RoutinePointsModel;
