import RoutineHomeModel from "./RoutineHomeModel";

const contract = {
  hasRoutines: true,
  pending: [
    {
      anyMember: false,
      dayPeriod: null,
      dueDate: "2026-12-24",
      name: "Feed Mel",
      ownerUserId: "user-1",
      roomId: null,
      routineId: "routine-1",
      state: "PENDING",
      taskId: "task-1",
      timeKind: "EXACT",
      timeOfDay: "19:00",
    },
    {
      anyMember: true,
      dayPeriod: "EVENING",
      dueDate: "2026-12-24",
      name: "Water plants",
      ownerUserId: null,
      routineId: "routine-1",
      state: "OVERDUE",
      taskId: "task-2",
      timeKind: "PERIOD",
      timeOfDay: null,
    },
  ],
  pendingTotal: 5,
  routines: {
    "routine-1": { color: "#C2410C", icon: "dog", name: "Mel care" },
  },
  summary: {
    done: 4,
    due: 9,
    incomingRequests: 1,
    myOverdue: 2,
    skipped: 0,
    tomorrowDue: 6,
  },
  timeZone: "America/Sao_Paulo",
  today: "2026-12-24",
  weekGoals: [
    { done: 2, name: "Gym", routineId: "routine-1", target: 3, taskId: "t-3" },
  ],
  weekGoalsTotal: 1,
};

describe("RoutineHomeModel", () => {
  it("SHOULD map the contract payload", () => {
    const home = RoutineHomeModel.toHome(contract);

    expect(home.today).toBe("2026-12-24");
    expect(home.timeZone).toBe("America/Sao_Paulo");
    expect(home.hasRoutines).toBe(true);
    expect(home.summary).toEqual({
      done: 4,
      due: 9,
      incomingRequests: 1,
      myOverdue: 2,
      skipped: 0,
      tomorrowDue: 6,
    });
    expect(home.pendingTotal).toBe(5);
    expect(home.pending[0]).toEqual({
      anyMember: false,
      dueDate: "2026-12-24",
      expensePlan: null,
      name: "Feed Mel",
      ownerUserId: "user-1",
      roomId: null,
      routineId: "routine-1",
      state: "PENDING",
      stockItems: [],
      stockMode: "AUTO",
      taskId: "task-1",
      time: { kind: "EXACT", time: "19:00" },
    });
    expect(home.pending[1].time).toEqual({
      kind: "PERIOD",
      period: "EVENING",
    });
    expect(home.pending[1].state).toBe("OVERDUE");
    expect(home.pending[1].ownerUserId).toBeNull();
    expect(home.routines["routine-1"]).toEqual({
      color: "#C2410C",
      icon: "dog",
      name: "Mel care",
    });
    expect(home.weekGoals).toEqual([
      {
        done: 2,
        name: "Gym",
        routineId: "routine-1",
        target: 3,
        taskId: "t-3",
      },
    ]);
    expect(home.weekGoalsTotal).toBe(1);
  });

  it("SHOULD drop a row with an unknown time kind", () => {
    const home = RoutineHomeModel.toHome({
      ...contract,
      pending: [{ ...contract.pending[0], timeKind: "SOMETIMES" }],
    });

    expect(home.pending).toEqual([]);
  });

  it("SHOULD read empty lists and a missing routine ref", () => {
    const home = RoutineHomeModel.toHome({ today: "2026-12-24" });

    expect(home.hasRoutines).toBe(false);
    expect(home.pending).toEqual([]);
    expect(home.pendingTotal).toBe(0);
    expect(home.weekGoals).toEqual([]);
    expect(home.routines).toEqual({});
    expect(home.timeZone).toBeUndefined();
    expect(RoutineHomeModel.toRoutine(undefined)).toEqual({
      color: "",
      icon: "",
      name: "",
    });
  });

  it("SHOULD read an ANY time and an unknown state as pending", () => {
    const home = RoutineHomeModel.toHome({
      ...contract,
      pending: [
        {
          ...contract.pending[0],
          ownerUserId: 3,
          state: "WHATEVER",
          timeKind: "ANY",
        },
      ],
    });

    expect(home.pending[0].time).toEqual({ kind: "ANY" });
    expect(home.pending[0].state).toBe("PENDING");
    expect(home.pending[0].ownerUserId).toBeNull();
  });
});

describe("rooms (spec 185)", () => {
  it("SHOULD read the room of a pending row AND the rooms in use", () => {
    const home = RoutineHomeModel.toHome({
      ...contract,
      pending: [{ ...contract.pending[0], roomId: "room-1" }],
      rooms: [
        {
          color: "#C2410C",
          icon: "home",
          id: "room-1",
          name: "Kitchen",
          position: 0,
        },
      ],
    });

    expect(home.pending[0].roomId).toBe("room-1");
    expect(home.rooms[0].name).toBe("Kitchen");
  });

  it("SHOULD default an older API to no rooms", () => {
    expect(RoutineHomeModel.toHome({ today: "2026-12-24" }).rooms).toEqual([]);
  });
});
