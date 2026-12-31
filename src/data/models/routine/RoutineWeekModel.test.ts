import RoutineWeekModel from "./RoutineWeekModel";

describe("RoutineWeekModel", () => {
  it("SHOULD adapt a full week", () => {
    const week = RoutineWeekModel.toWeek({
      days: ["2026-12-21"],
      items: [
        {
          dueDate: "2026-12-21",
          routineId: "r-1",
          rowUserId: "u-1",
          state: "DONE",
          task: { frequencyKind: "TIMES_PER_WEEK", name: "Walk" },
          taskId: "t-1",
        },
      ],
      people: [{ kind: "FORMER_MEMBER", name: "Lee", userId: "u-4" }],
      routines: {
        "r-1": {
          color: "#fff",
          icon: "home",
          name: "House",
          owner: { id: "f", name: "F", type: "FAMILY" },
        },
      },
      showUnassigned: true,
      timeZone: "America/Sao_Paulo",
      today: "2026-12-23",
      week: "2026-12-21",
      weekGoals: [
        {
          done: 1,
          routineId: "r-1",
          rowUserId: null,
          target: 3,
          task: { name: "Gym" },
          taskId: "t-2",
        },
      ],
    });

    expect(week.items[0]).toMatchObject({ rowUserId: "u-1", state: "DONE" });
    expect(week.people[0].kind).toBe("FORMER_MEMBER");
    expect(week.routines["r-1"].name).toBe("House");
    expect(week.weekGoals[0]).toMatchObject({ rowUserId: null, target: 3 });
    expect(week.timeZone).toBe("America/Sao_Paulo");
  });

  it("SHOULD read the alerts AND the missing count of a goal (spec 179)", () => {
    const week = RoutineWeekModel.toWeek({
      alerts: [
        {
          count: 3,
          dueDates: ["2026-12-21"],
          routineId: "r-1",
          taskId: "t-1",
          taskName: "Trash",
          userId: "u-1",
        },
      ],
      today: "2026-12-24",
      week: "2026-12-21",
      weekGoals: [
        { done: 3, missed: 1, routineId: "r-1", target: 4, taskId: "t-2" },
      ],
    });

    expect(week.alerts[0]).toMatchObject({ count: 3, taskName: "Trash" });
    expect(week.weekGoals[0].missed).toBe(1);
  });

  it("SHOULD be defensive with missing data", () => {
    const week = RoutineWeekModel.toWeek({
      items: [{ dueDate: "2026-12-21", task: {}, taskId: "t" }],
      people: [{ kind: "ALIEN", userId: "u" }],
      today: "2026-12-23",
      week: "2026-12-21",
    });

    expect(week.days).toEqual([]);
    expect(week.weekGoals).toEqual([]);
    expect(week.alerts).toEqual([]);
    expect(week.showUnassigned).toBe(false);
    expect(week.timeZone).toBeUndefined();
    expect(week.items[0].rowUserId).toBeNull();
    expect(week.people[0]).toMatchObject({ kind: "MEMBER", name: "" });
  });

  it("SHOULD default a goal with no count, target, task or row", () => {
    const week = RoutineWeekModel.toWeek({
      today: "2026-12-23",
      week: "2026-12-21",
      weekGoals: [{ routineId: "r-1", taskId: "t-1" }],
    });

    expect(week.weekGoals[0]).toEqual({
      done: 0,
      missed: null,
      routineId: "r-1",
      rowUserId: null,
      target: 1,
      task: { frequencyKind: "TIMES_PER_WEEK", name: "" },
      taskId: "t-1",
    });
  });

  it("SHOULD default an alert with no count, dates or task name", () => {
    const week = RoutineWeekModel.toWeek({
      alerts: [{ routineId: "r-1", taskId: "t-1", userId: "u-1" }],
      today: "2026-12-23",
      week: "2026-12-21",
    });

    expect(week.alerts[0]).toEqual({
      count: 0,
      dueDates: [],
      routineId: "r-1",
      taskId: "t-1",
      taskName: "",
      userId: "u-1",
    });
  });
});

describe("rooms (spec 185)", () => {
  it("SHOULD read the rooms in use AND the room and maintenance flag of an item", () => {
    const week = RoutineWeekModel.toWeek({
      items: [
        {
          dueDate: "2026-12-21",
          maintenance: true,
          roomId: "room-1",
          routineId: "r-1",
          rowUserId: null,
          state: "PENDING",
          task: { frequencyKind: "INTERVAL", name: "Oven" },
          taskId: "t-1",
        },
      ],
      rooms: [
        {
          color: "#C2410C",
          icon: "home",
          id: "room-1",
          name: "Kitchen",
          position: 0,
        },
      ],
      today: "2026-12-23",
      week: "2026-12-21",
    });

    expect(week.rooms).toEqual([
      {
        color: "#C2410C",
        icon: "home",
        id: "room-1",
        name: "Kitchen",
        position: 0,
      },
    ]);
    expect(week.items[0]).toMatchObject({
      maintenance: true,
      roomId: "room-1",
    });
  });

  it("SHOULD default an older API week to no rooms", () => {
    expect(
      RoutineWeekModel.toWeek({ today: "2026-12-23", week: "2026-12-21" })
        .rooms,
    ).toEqual([]);
  });
});
