import RoutinePointsModel from "./RoutinePointsModel";

describe("RoutinePointsModel", () => {
  it("SHOULD read the off overview with only the switch, the read-only flag and the table", () => {
    expect(
      RoutinePointsModel.toOverview({
        enabled: false,
        familyId: "f-1",
        pointsByWeight: { "1": 5, "3": 20 },
        readOnly: false,
      }),
    ).toEqual({
      enabled: false,
      familyId: "f-1",
      members: [],
      pointsByWeight: { "1": 5, "3": 20 },
      readOnly: false,
      requests: [],
      rewards: [],
    });
  });

  it("SHOULD read the members in the order received, the goal, the rewards AND the requests", () => {
    const overview = RoutinePointsModel.toOverview({
      enabled: true,
      enabledAt: "2026-12-01T12:00:00Z",
      familyId: "f-1",
      goal: {
        earned: "1240",
        months: [{ earned: 1380, month: "2026-10" }],
        points: 1500,
        reached: false,
        reward: "Dinner out",
        updatedByName: "Ana",
      },
      members: [
        { available: 220, balance: 340, isMe: true, name: "Me", reserved: 120 },
        { balance: -15, name: "Zed", userId: "u-3" },
      ],
      pointsByWeight: { "1": 5 },
      readOnly: false,
      requests: [
        {
          canConfirm: true,
          createdAt: "2026-12-24T10:00:00Z",
          id: "q-1",
          note: "",
          points: 50,
          requestedBy: { id: "u-2", name: "Ana" },
          rewardId: "w-1",
          rewardName: "A day off",
        },
      ],
      rewards: [{ description: "x", id: "w-1", name: "A day off", points: 50 }],
      today: "2026-12-24",
    });

    expect(overview.members.map((member) => member.name)).toEqual([
      "Me",
      "Zed",
    ]);
    expect(overview.members[1]).toMatchObject({ balance: -15, isMe: false });
    expect(overview.goal).toEqual({
      earned: 1240,
      months: [{ earned: 1380, month: "2026-10" }],
      points: 1500,
      reached: false,
      reward: "Dinner out",
      updatedByName: "Ana",
    });
    expect(overview.requests[0]).toEqual({
      canCancel: false,
      canConfirm: true,
      createdAt: "2026-12-24T10:00:00Z",
      id: "q-1",
      points: 50,
      requestedBy: { id: "u-2", name: "Ana" },
      rewardId: "w-1",
      rewardName: "A day off",
    });
    expect(overview.rewards[0].description).toBe("x");
    expect(overview.today).toBe("2026-12-24");
  });

  it("SHOULD read an unknown redemption status as REQUESTED AND keep optional fields absent", () => {
    const item = RoutinePointsModel.toRedemption({
      createdAt: "c",
      id: "q-1",
      points: 10,
      requestedBy: { id: "u", name: "A" },
      resolution: "MEMBER_LEFT",
      rewardName: "R",
      status: "WEIRD",
    });

    expect(item.status).toBe("REQUESTED");
    expect(item.resolution).toBe("MEMBER_LEFT");
    expect("note" in item).toBe(false);
    expect("resolvedBy" in item).toBe(false);
  });

  it("SHOULD read the ledger lines, drop an unknown kind AND read the summary", () => {
    const page = RoutinePointsModel.toLedger({
      items: [
        {
          coveredUserName: "Ana",
          date: "2026-12-24",
          kind: "EARNED",
          points: 35,
          routineName: "House",
          taskId: "t-1",
          taskName: "Bathroom",
          weight: 4,
        },
        {
          date: "2026-12-23",
          kind: "REDEMPTION",
          points: 120,
          resolvedByName: "Ana",
          rewardName: "Breakfast",
          status: "CONFIRMED",
        },
        { kind: "OTHER" },
      ],
      nextCursor: "c",
      summary: { earned: 35, reserved: 0, spent: 120 },
    });

    expect(page.items).toHaveLength(2);
    expect(page.items[0]).toMatchObject({ coveredUserName: "Ana", weight: 4 });
    expect(page.nextCursor).toBe("c");
    expect(page.summary).toEqual({ earned: 35, reserved: 0, spent: 120 });
  });

  it("SHOULD read the Home points AND nothing when absent", () => {
    expect(RoutinePointsModel.toHomePoints(undefined)).toBeUndefined();
    expect(
      RoutinePointsModel.toHomePoints({
        families: [
          {
            familyId: "f-1",
            goal: { earned: 1, points: 2, reached: true, reward: "R" },
          },
          { familyId: "f-2" },
        ],
        requestsToAnswer: 2,
      }),
    ).toEqual({
      families: [
        {
          familyId: "f-1",
          goal: { earned: 1, points: 2, reached: true, reward: "R" },
        },
        { familyId: "f-2" },
      ],
      requestsToAnswer: 2,
    });
  });
});
