import {
  RoutinePointsGoal,
  RoutinePointsOverview,
} from "@domain/entities/routine/RoutinePointsEntities";
import { pointsNeeded } from "@domain/services/routine/routinePoints";
import { TranslationKeys } from "@presentation/i18n/types";

export interface PointsGoalUI {
  // 0..1 for the bar.
  ratio: number;
  reached: boolean;
  reachedText: string;
  rewardText: string;
  statusText: string;
  title: string;
}

export interface PointsMemberUI {
  balanceText: string;
  // Spoken and shown in words: a negative is never only a colour.
  hint?: string;
  isMe: boolean;
  name: string;
  negative: boolean;
  subText: string;
  userId: string;
}

export interface PointsRequestUI {
  canCancel: boolean;
  canConfirm: boolean;
  id: string;
  mine: boolean;
  // "Needs another member to confirm": nobody else can answer.
  needsOther: boolean;
  note?: string;
  pointsText: string;
  title: string;
}

export interface PointsRewardUI {
  // "Redeem", or "120 to go" (the text is kept on the disabled button).
  actionLabel: string;
  canRedeem: boolean;
  description?: string;
  id: string;
  name: string;
  pointsText: string;
}

export interface PointsUI {
  // The viewer's points available (0 without a card of their own).
  available: number;
  enabled: boolean;
  familyId: string;
  goal: null | PointsGoalUI;
  hasGoal: boolean;
  members: PointsMemberUI[];
  months: RoutinePointsGoal["months"];
  readOnly: boolean;
  requests: PointsRequestUI[];
  rewards: PointsRewardUI[];
  // A family with a single accepted member: nobody can confirm.
  single: boolean;
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// Spec 189 FR 20: the members in the order the API sends (you first, then alphabetical); no sort, no position and no
// highlight other than "you". A negative balance is in words ("minus 15 points") and carries the hint.
export function toPointsUI(
  overview: RoutinePointsOverview,
  t: Translate,
  languageTag: string,
): PointsUI {
  const format = new Intl.NumberFormat(languageTag);
  const me = overview.members.find((member) => member.isMe);
  const available = me?.available ?? 0;
  const single = overview.members.length < 2;

  return {
    available,
    enabled: overview.enabled,
    familyId: overview.familyId,
    goal: overview.goal ? toGoalUI(overview.goal, t, format) : null,
    hasGoal: !!overview.goal,
    members: overview.members.map((member) => {
      const negative = member.balance < 0;

      return {
        balanceText: negative
          ? t("routines.points.balanceNegative", {
              count: format.format(Math.abs(member.balance)),
            })
          : t("routines.points.balance", {
              count: format.format(member.balance),
            }),
        hint: negative ? t("routines.points.members.negativeHint") : undefined,
        isMe: member.isMe,
        name: member.isMe ? t("routines.points.members.you") : member.name,
        negative,
        subText:
          member.reserved > 0
            ? t("routines.points.members.reservedLine", {
                available: format.format(member.available),
                reserved: format.format(member.reserved),
              })
            : t("routines.points.members.allAvailable"),
        userId: member.userId,
      };
    }),
    months: overview.goal?.months ?? [],
    readOnly: overview.readOnly,
    requests: overview.requests.map((request) => {
      const mine = request.requestedBy.id === me?.userId;

      return {
        canCancel: request.canCancel,
        canConfirm: request.canConfirm,
        id: request.id,
        mine,
        needsOther: single && mine,
        note: request.note,
        pointsText: t("routines.points.requests.askedPoints", {
          points: format.format(request.points),
        }),
        title: mine
          ? t("routines.points.requests.mine", { reward: request.rewardName })
          : t("routines.points.requests.asked", {
              name: request.requestedBy.name,
              reward: request.rewardName,
            }),
      };
    }),
    rewards: overview.rewards.map((reward) => {
      const missing = pointsNeeded(reward.points, available);

      return {
        actionLabel:
          missing === 0
            ? t("routines.points.reward.redeem")
            : t("routines.points.reward.missing", {
                count: format.format(missing),
              }),
        canRedeem: missing === 0,
        description: reward.description,
        id: reward.id,
        name: reward.name,
        pointsText: t("routines.points.reward.points", {
          count: format.format(reward.points),
        }),
      };
    }),
    single,
  };
}

function toGoalUI(
  goal: RoutinePointsGoal,
  t: Translate,
  format: Intl.NumberFormat,
): PointsGoalUI {
  const missing = Math.max(0, goal.points - goal.earned);

  return {
    ratio: goal.points > 0 ? Math.min(1, goal.earned / goal.points) : 0,
    reached: goal.reached,
    reachedText: t("routines.points.goal.reached", { reward: goal.reward }),
    rewardText: goal.reward,
    statusText: goal.reached
      ? t("routines.points.goal.reached", { reward: goal.reward })
      : t("routines.points.goal.missing", { count: format.format(missing) }),
    title: t("routines.points.goal.progress", {
      earned: format.format(goal.earned),
      points: format.format(goal.points),
    }),
  };
}
