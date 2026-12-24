import RoutineNoticesModel from "./RoutineNoticesModel";

describe("toNotices", () => {
  it("SHOULD map the contract payload", () => {
    const result = RoutineNoticesModel.toNotices({
      muted: true,
      quiet: { end: "07:00", start: "22:00" },
      routine: {
        id: "r-1",
        name: "Casa",
        ownerName: "Silva",
        ownerType: "FAMILY",
      },
      timeZone: "America/Sao_Paulo",
      types: [
        { enabled: true, type: "ROUTINE_SWAP" },
        { enabled: false, type: "ROUTINE_ALERT" },
        { enabled: true, type: "UNKNOWN" },
      ],
      upcoming: [
        {
          dueDate: "2026-12-25",
          skipped: "SWAPPED_AWAY",
          takenBy: { id: "u-2", name: "Marina" },
          taskId: "t-1",
          taskName: "Tirar o lixo",
          time: "20:00",
          whose: "MINE",
        },
      ],
    });

    expect(result.muted).toBe(true);
    expect(result.quiet).toEqual({ end: "07:00", start: "22:00" });
    expect(result.routine.ownerType).toBe("FAMILY");
    expect(result.types).toEqual([
      { enabled: true, type: "ROUTINE_SWAP" },
      { enabled: false, type: "ROUTINE_ALERT" },
    ]);
    expect(result.upcoming[0]).toEqual({
      dueDate: "2026-12-25",
      skipped: "SWAPPED_AWAY",
      takenBy: { id: "u-2", name: "Marina" },
      taskId: "t-1",
      taskName: "Tirar o lixo",
      time: "20:00",
      whose: "MINE",
    });
  });

  it("SHOULD be tolerant of missing lists AND unknown enums", () => {
    const empty = RoutineNoticesModel.toNotices({});

    expect(empty.types).toEqual([]);
    expect(empty.upcoming).toEqual([]);
    expect(empty.quiet).toBeNull();
    expect(empty.muted).toBe(false);

    const upcoming = RoutineNoticesModel.toUpcoming({
      skipped: "OTHER",
      whose: "OTHER",
    });

    expect(upcoming.whose).toBe("ANY_MEMBER");
    expect(upcoming.skipped).toBeNull();
    expect(upcoming.takenBy).toBeNull();
  });
});

describe("toToday", () => {
  it("SHOULD map the preview rows AND fall back on unknown values", () => {
    expect(
      RoutineNoticesModel.toToday({
        items: [
          {
            count: 3,
            kind: "REMINDER",
            time: "19:00",
            title: "3 tarefas agora",
            type: "ROUTINE_REMINDER",
          },
          { kind: "X", time: "21:00", title: "x", type: "X" },
        ],
      }).items,
    ).toEqual([
      {
        count: 3,
        kind: "REMINDER",
        time: "19:00",
        title: "3 tarefas agora",
        type: "ROUTINE_REMINDER",
      },
      {
        count: 1,
        kind: "REMINDER",
        time: "21:00",
        title: "x",
        type: "ROUTINE_REMINDER",
      },
    ]);
    expect(RoutineNoticesModel.toToday({}).items).toEqual([]);
  });
});
