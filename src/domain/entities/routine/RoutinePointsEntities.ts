// `GET /routines/home` `points`: the goal line of each family with points on and the requests the viewer can answer.
export interface RoutineHomePoints {
  families: {
    familyId: string;
    goal?: { earned: number; points: number; reached: boolean; reward: string };
  }[];
  requestsToAnswer: number;
}

export interface RoutinePointsGoal {
  earned: number;
  // The last closed months, oldest first.
  months: RoutinePointsMonth[];
  points: number;
  reached: boolean;
  reward: string;
  updatedByName?: string;
}

export type RoutinePointsLedgerItem =
  | {
      coveredUserName?: string;
      date: string;
      kind: "EARNED";
      points: number;
      routineName: string;
      taskId: string;
      taskName: string;
      weight?: number;
    }
  | {
      date: string;
      kind: "REDEMPTION";
      points: number;
      resolvedByName?: string;
      rewardName: string;
      status: RoutineRedemptionStatus;
    };

export interface RoutinePointsLedgerPage {
  items: RoutinePointsLedgerItem[];
  nextCursor?: string;
  summary?: { earned: number; reserved: number; spent: number };
}

export interface RoutinePointsMember {
  // The points this month; never used to order or highlight people.
  available: number;
  balance: number;
  earnedThisMonth: number;
  isMe: boolean;
  name: string;
  reserved: number;
  userId: string;
}

export interface RoutinePointsMonth {
  earned: number;
  month: string;
}

export interface RoutinePointsOverview {
  enabled: boolean;
  enabledAt?: string;
  familyId: string;
  goal?: RoutinePointsGoal;
  // The API order: you first, then alphabetical. Never sorted by points.
  members: RoutinePointsMember[];
  // Weight (1 to 5) -> points; the mirror of the API table.
  pointsByWeight: Record<string, number>;
  readOnly: boolean;
  requests: RoutinePointsRequest[];
  rewards: RoutineReward[];
  today?: string;
}

// An open request of the overview (the viewer can answer it or cancel it).
export interface RoutinePointsRequest {
  canCancel: boolean;
  canConfirm: boolean;
  createdAt: string;
  id: string;
  note?: string;
  points: number;
  requestedBy: RoutineRedemptionPerson;
  rewardId?: string;
  rewardName: string;
}

export interface RoutineRedemption {
  createdAt: string;
  id: string;
  note?: string;
  points: number;
  refuseReason?: string;
  requestedBy: RoutineRedemptionPerson;
  resolution?: "MEMBER_LEFT";
  resolvedAt?: string;
  resolvedBy?: RoutineRedemptionPerson;
  rewardId?: string;
  rewardName: string;
  status: RoutineRedemptionStatus;
}

export interface RoutineRedemptionPerson {
  id: string;
  name: string;
}

// Spec 189: points and rewards between adults. The shapes of `GET /routines/points`, its ledger and the redemptions.
export type RoutineRedemptionStatus =
  | "CANCELLED"
  | "CONFIRMED"
  | "REFUSED"
  | "REQUESTED";

export interface RoutineReward {
  description?: string;
  id: string;
  name: string;
  points: number;
}

// Spec 189 FR 12, 14: the limits the forms check before the API does.
export const REWARD_NAME_MAX = 60;
export const REWARD_POINTS_MAX = 100000;
export const REWARD_DESCRIPTION_MAX = 200;
export const GOAL_POINTS_MAX = 1000000;
export const GOAL_REWARD_MAX = 80;
export const REDEMPTION_NOTE_MAX = 200;
export const LEDGER_MONTHS_BACK = 24;
