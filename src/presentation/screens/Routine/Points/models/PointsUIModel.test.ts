import { RoutinePointsOverview } from "@domain/entities/routine/RoutinePointsEntities";

import { toPointsUI } from "./PointsUIModel";

function overview(
  overrides: Partial<RoutinePointsOverview> = {},
): RoutinePointsOverview {
  return {
    enabled: true,
    familyId: "f-1",
    members: [
      {
        available: 220,
        balance: 340,
        earnedThisMonth: 1,
        isMe: true,
        name: "Me",
        reserved: 120,
        userId: "u-1",
      },
      {
        available: -15,
        balance: -15,
        earnedThisMonth: 1,
        isMe: false,
        name: "Zed",
        reserved: 0,
        userId: "u-2",
      },
      {
        available: 900,
        balance: 900,
        earnedThisMonth: 1,
        isMe: false,
        name: "Ana",
        reserved: 0,
        userId: "u-3",
      },
    ],
    pointsByWeight: {},
    readOnly: false,
    requests: [],
    rewards: [
      { id: "w-1", name: "Movie", points: 30 },
      { id: "w-2", name: "Night off", points: 300 },
    ],
    ...overrides,
  };
}

function t(key: string, params?: Record<string, unknown>) {
  return `${key}${params ? JSON.stringify(params) : ""}`;
}

function ui(value = overview()) {
  return toPointsUI(value, t as never, "en-US");
}

it("SHOULD keep the members in the order received, never sorted by points", () => {
  expect(ui().members.map((member) => member.userId)).toEqual([
    "u-1",
    "u-2",
    "u-3",
  ]);
});

it("SHOULD call the viewer you AND say a negative balance in words with its hint", () => {
  const { members } = ui();

  expect(members[0].name).toBe("routines.points.members.you");
  expect(members[1].negative).toBe(true);
  expect(members[1].balanceText).toContain("balanceNegative");
  expect(members[1].balanceText).toContain('"count":"15"');
  expect(members[1].hint).toBe("routines.points.members.negativeHint");
  expect(members[0].hint).toBeUndefined();
});

it("SHOULD say reserved and available, or all available", () => {
  const { members } = ui();

  expect(members[0].subText).toContain("reservedLine");
  expect(members[1].subText).toBe("routines.points.members.allAvailable");
});

it("SHOULD offer Redeem when the available amount covers it AND keep the missing text otherwise", () => {
  const { rewards } = ui();

  expect(rewards[0]).toMatchObject({
    actionLabel: "routines.points.reward.redeem",
    canRedeem: true,
  });
  expect(rewards[1].canRedeem).toBe(false);
  expect(rewards[1].actionLabel).toContain('"count":"80"');
});

it("SHOULD say a request of the viewer needs another member only in a single-member family", () => {
  const request = {
    canCancel: true,
    canConfirm: false,
    createdAt: "c",
    id: "q-1",
    points: 50,
    requestedBy: { id: "u-1", name: "Me" },
    rewardName: "Movie",
  };

  expect(ui(overview({ requests: [request] })).requests[0]).toMatchObject({
    mine: true,
    needsOther: false,
  });

  const alone = overview({
    members: overview().members.slice(0, 1),
    requests: [request],
  });

  expect(ui(alone).single).toBe(true);
  expect(ui(alone).requests[0].needsOther).toBe(true);
});

it("SHOULD build the goal with a clamped bar AND the reached text", () => {
  const goal = {
    earned: 1600,
    months: [],
    points: 1500,
    reached: true,
    reward: "Dinner out",
  };
  const value = ui(overview({ goal }));

  expect(value.goal?.ratio).toBe(1);
  expect(value.goal?.reached).toBe(true);
  expect(value.goal?.statusText).toContain("goal.reached");
  expect(ui().goal).toBeNull();
  expect(ui().hasGoal).toBe(false);
});
