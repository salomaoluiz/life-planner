import { RoutinePointsOverview } from "@domain/entities/routine/RoutinePointsEntities";

export const ME = "8a6e0804-2bd0-4672-b79d-d97027f9071a";

// Spec 189: the overview the tests share (you first, then alphabetical; never sorted by points).
export function pointsFixture(
  overrides: Partial<RoutinePointsOverview> = {},
): RoutinePointsOverview {
  return {
    enabled: true,
    enabledAt: "2026-12-01T12:00:00Z",
    familyId: "family-1",
    goal: {
      earned: 1240,
      months: [{ earned: 1380, month: "2026-10" }],
      points: 1500,
      reached: false,
      reward: "Dinner out",
    },
    members: [
      {
        available: 220,
        balance: 340,
        earnedThisMonth: 420,
        isMe: true,
        name: "Test User",
        reserved: 120,
        userId: ME,
      },
      {
        available: 465,
        balance: 515,
        earnedThisMonth: 560,
        isMe: false,
        name: "Ana",
        reserved: 50,
        userId: "user-2",
      },
    ],
    pointsByWeight: { "1": 5, "2": 10, "3": 20, "4": 35, "5": 50 },
    readOnly: false,
    requests: [
      {
        canCancel: false,
        canConfirm: true,
        createdAt: "2026-12-24T10:00:00Z",
        id: "req-1",
        points: 50,
        requestedBy: { id: "user-2", name: "Ana" },
        rewardName: "A day off the dishes",
      },
    ],
    rewards: [
      { id: "rew-1", name: "Pick the movie", points: 30 },
      { id: "rew-2", name: "A night off", points: 300 },
    ],
    today: "2026-12-24",
    ...overrides,
  };
}
