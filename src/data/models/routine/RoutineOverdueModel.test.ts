import RoutineOverdueModel from "./RoutineOverdueModel";

function item(overrides: Record<string, unknown> = {}) {
  return {
    dueDate: "2026-12-20",
    missedBy: "NEXT_OCCURRENCE",
    missedOn: "2026-12-21",
    ownerUserId: "user-1",
    routineId: "routine-1",
    state: "OVERDUE",
    task: { frequencyKind: "INTERVAL", name: "Water", weight: 3 },
    taskId: "task-1",
    turnUserId: null,
    ...overrides,
  };
}

describe("RoutineOverdueModel", () => {
  it("SHOULD parse a valid payload with viewer and member people", () => {
    const result = RoutineOverdueModel.toOverdue({
      alerts: [
        {
          count: 3,
          dueDates: ["2026-12-21"],
          routineId: "routine-1",
          taskId: "task-1",
          taskName: "Trash",
          userId: "user-2",
        },
      ],
      counts: {
        byUser: { "user-2": 1 },
        mine: 1,
        missed: 1,
        total: 2,
        unassigned: 0,
      },
      markWindowStart: "2026-12-17",
      missed: [item({ state: "MISSED" })],
      overdue: [item()],
      people: [
        { kind: "VIEWER", name: "Me", userId: "user-1" },
        { kind: "MEMBER", name: "Sam", userId: "user-2" },
      ],
      routines: {},
      timeZone: "UTC",
      today: "2026-12-24",
    });

    expect(result.people.map((person) => person.kind)).toEqual([
      "VIEWER",
      "MEMBER",
    ]);
    expect(result.counts.byUser).toEqual({ "user-2": 1 });
    expect(result.alerts[0].taskName).toBe("Trash");
    expect(result.missed[0].state).toBe("MISSED");
    expect(result.overdue[0].missedBy).toBe("NEXT_OCCURRENCE");
    expect(result.timeZone).toBe("UTC");
  });

  it("SHOULD fall back to OVERDUE for an unknown state and fill the adapter fields", () => {
    const result = RoutineOverdueModel.toItem(
      item({ state: "WHATEVER", task: { name: "Water", weight: undefined } }),
    );

    expect(result.state).toBe("OVERDUE");
    expect(result.canRequest).toBe(false);
    expect(result.request).toBeNull();
    expect(result.task.rotationNext).toBeNull();
    expect(result.task.rotationUnit).toBeNull();
    expect(result.week).toBeNull();
    expect(result.task.weight).toBe(2);
  });

  it("SHOULD tolerate an empty payload and an unknown missedBy", () => {
    const result = RoutineOverdueModel.toOverdue({ today: "2026-12-24" });

    expect(result.overdue).toEqual([]);
    expect(result.alerts).toEqual([]);
    expect(result.counts.total).toBe(0);
    expect(
      RoutineOverdueModel.toItem(item({ missedBy: "x" })).missedBy,
    ).toBeNull();
  });

  it("SHOULD parse the routines map, a person with no name and an item with no task", () => {
    const result = RoutineOverdueModel.toOverdue({
      overdue: [{ dueDate: "2026-12-20", routineId: "r-1", taskId: "t-1" }],
      people: [{ userId: "user-9" }],
      routines: {
        "routine-1": {
          color: "#000000",
          icon: "home",
          name: "House",
          owner: { id: "f-1", name: "Family", type: "FAMILY" },
        },
      },
      today: "2026-12-24",
    });

    expect(result.routines["routine-1"].name).toBe("House");
    expect(result.people[0]).toEqual({
      kind: "MEMBER",
      name: "",
      userId: "user-9",
    });
    expect(result.overdue[0].task.rotationNext).toBeNull();
  });
});

describe("rooms (spec 185)", () => {
  it("SHOULD read the room of an item AND the rooms in use", () => {
    const result = RoutineOverdueModel.toOverdue({
      overdue: [item({ roomId: "room-1" })],
      rooms: [
        {
          color: "#C2410C",
          icon: "home",
          id: "room-1",
          name: "Kitchen",
          position: 0,
        },
      ],
      today: "2026-12-24",
    });

    expect(result.overdue[0].roomId).toBe("room-1");
    expect(result.overdue[0].maintenance).toBe(false);
    expect(result.rooms[0].name).toBe("Kitchen");
  });

  it("SHOULD default an older API to no room AND no rooms", () => {
    const result = RoutineOverdueModel.toOverdue({
      overdue: [item()],
      today: "2026-12-24",
    });

    expect(result.overdue[0].roomId).toBeNull();
    expect(result.rooms).toEqual([]);
  });
});
