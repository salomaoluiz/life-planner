import {
  RoutineHome,
  RoutineHomePending,
} from "@domain/entities/routine/RoutineHomeEntities";

// A translator that shows the key and the params, so the tests assert both.
export function fakeT(key: string, params?: Record<string, unknown>): string {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

export function homePending(
  id: string,
  overrides: Partial<RoutineHomePending> = {},
): RoutineHomePending {
  return {
    anyMember: false,
    dueDate: "2026-12-24",
    name: `Task ${id}`,
    ownerUserId: "user-1",
    roomId: null,
    routineId: "routine-1",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    taskId: id,
    time: { kind: "EXACT", time: "19:00" },
    ...overrides,
  };
}

export function routineHome(overrides: Partial<RoutineHome> = {}): RoutineHome {
  return {
    hasRoutines: true,
    pending: [homePending("a"), homePending("b", { time: { kind: "ANY" } })],
    pendingTotal: 2,
    rooms: [],
    routines: {
      "routine-1": { color: "#C2410C", icon: "dog", name: "Mel care" },
    },
    summary: {
      done: 4,
      due: 9,
      incomingRequests: 0,
      myOverdue: 0,
      skipped: 1,
      tomorrowDue: 3,
    },
    timeZone: "America/Sao_Paulo",
    today: "2026-12-24",
    weekGoals: [],
    weekGoalsTotal: 0,
    ...overrides,
  };
}
