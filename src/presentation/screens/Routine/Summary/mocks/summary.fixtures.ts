import {
  RoutinePersonReport,
  RoutineReport,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

export const ME = "user-me";
export const MARINA = "user-marina";
export const PEDRO = "user-pedro";
export const FAMILY = "family-1";

function translatorOf(table: Record<string, unknown>) {
  function lookup(key: string): unknown {
    return key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)?.[part],
        table,
      );
  }

  return (key: string, params?: Record<string, unknown>) => {
    const value = lookup(key);

    return String(value ?? key).replace(/{{(\w+)}}/g, (_, name: string) =>
      String(params?.[name]),
    );
  };
}

export const tEn = translatorOf({ routines: enUS.translation.routines });
export const tPt = translatorOf({ routines: ptBR.translation.routines });

export function personReportFixture(
  patch: Partial<RoutinePersonReport> = {},
): RoutinePersonReport {
  return {
    counts: { all: 4, covered: 2, missed: 1, skipped: 1 },
    items: [
      {
        daysEarly: null,
        doneById: MARINA,
        dueDate: "2026-12-23",
        ownerUserId: MARINA,
        relation: "OWN",
        routineColor: "green",
        routineIcon: "home",
        routineId: "r-1",
        routineName: "House",
        skipReason: null,
        skipReasonKey: null,
        state: "DONE",
        taskId: "task-feed",
        taskName: "Feed Mel",
      },
      {
        daysEarly: null,
        doneById: ME,
        dueDate: "2026-12-22",
        ownerUserId: MARINA,
        relation: "BY_OTHER_ON_TURN",
        routineColor: "green",
        routineIcon: "home",
        routineId: "r-1",
        routineName: "House",
        skipReason: null,
        skipReasonKey: null,
        state: "DONE",
        taskId: "task-bath",
        taskName: "Clean the bathroom",
      },
      {
        daysEarly: null,
        doneById: MARINA,
        dueDate: "2026-12-22",
        ownerUserId: PEDRO,
        relation: "IN_PLACE_OF",
        routineColor: "green",
        routineIcon: "home",
        routineId: "r-1",
        routineName: "House",
        skipReason: null,
        skipReasonKey: null,
        state: "DONE",
        taskId: "task-trash",
        taskName: "Take out the trash",
      },
      {
        daysEarly: null,
        doneById: null,
        dueDate: "2026-12-18",
        ownerUserId: MARINA,
        relation: "OWN",
        routineColor: "green",
        routineIcon: "home",
        routineId: "r-1",
        routineName: "House",
        skipReason: null,
        skipReasonKey: null,
        state: "MISSED",
        taskId: "task-plants",
        taskName: "Water the plants",
      },
    ],
    people: {
      [MARINA]: { kind: "MEMBER", name: "Marina" },
      [ME]: { kind: "VIEWER", name: "Alex" },
      [PEDRO]: { kind: "MEMBER", name: "Pedro" },
    },
    period: {
      countUntil: "2026-12-24",
      current: true,
      end: "2026-12-31",
      kind: "MONTH",
      start: "2026-12-01",
    },
    person: {
      coveredByOthers: 1,
      coveredOthers: 1,
      done: 30,
      fairShare: 53,
      kind: "MEMBER",
      load: 56,
      missed: 5,
      name: "Marina",
      ownDone: 27,
      rate: 84,
      skipped: 2,
      userId: MARINA,
      userKey: MARINA,
    },
    timeZone: "America/Sao_Paulo",
    today: "2026-12-24",
    truncated: false,
    ...patch,
  };
}

// Spec 183: the artifact month (December: 93 done, 8 skipped, 17 missed against November 118 / 9 / 24). Fake ids only.
export function reportFixture(
  patch: Partial<RoutineReport> = {},
): RoutineReport {
  return {
    fairShare: 53,
    hasRoutines: true,
    highlights: {
      alerts: [
        {
          count: 3,
          endedById: PEDRO,
          endedOn: "2026-12-22",
          endedState: "DONE",
          from: "2026-12-01",
          name: "Clean the bathroom",
          taskId: "task-bath",
          to: "2026-12-15",
          userId: PEDRO,
        },
      ],
      mostMissed: [
        {
          missed: 5,
          name: "Clean the bathroom",
          routineId: "r-1",
          taskId: "task-bath",
        },
      ],
      streaks: [
        {
          capped: false,
          length: 21,
          name: "Feed Mel",
          routineId: "r-1",
          taskId: "task-feed",
          unit: "OCCURRENCE",
        },
        {
          capped: false,
          length: 3,
          name: "Gym",
          routineId: "r-2",
          taskId: "task-gym",
          unit: "WEEK",
        },
      ],
    },
    overview: {
      done: 93,
      missed: 17,
      previous: { done: 118, missed: 24, rate: 83, skipped: 9 },
      rate: 85,
      rateDelta: 2,
      skipped: 8,
    },
    owners: [
      { id: ME, name: null, type: OwnerType.USER },
      { id: FAMILY, name: "Silva family", type: OwnerType.FAMILY },
    ],
    people: [
      {
        coveredByOthers: 0,
        coveredOthers: 3,
        done: 38,
        kind: "VIEWER",
        load: 70,
        missed: 2,
        name: "Alex",
        ownDone: 41,
        rate: 93,
        skipped: 4,
        userId: ME,
        userKey: ME,
      },
      {
        coveredByOthers: 1,
        coveredOthers: 1,
        done: 30,
        kind: "MEMBER",
        load: 56,
        missed: 5,
        name: "Marina",
        ownDone: 27,
        rate: 84,
        skipped: 2,
        userId: MARINA,
        userKey: MARINA,
      },
      {
        coveredByOthers: 3,
        coveredOthers: 0,
        done: 23,
        kind: "MEMBER",
        load: 41,
        missed: 7,
        name: "Pedro",
        ownDone: 21,
        rate: 76,
        skipped: 2,
        userId: PEDRO,
        userKey: PEDRO,
      },
      {
        coveredByOthers: 0,
        coveredOthers: 0,
        done: 2,
        kind: "FORMER_MEMBER",
        load: 4,
        missed: 0,
        name: null,
        ownDone: 2,
        rate: 100,
        skipped: 0,
        userId: null,
        userKey: "fm-0123456789",
      },
    ],
    period: {
      countUntil: "2026-12-24",
      current: true,
      end: "2026-12-31",
      kind: "MONTH",
      range: { first: "2025-12-01", last: "2026-12-01" },
      start: "2026-12-01",
    },
    previous: { end: "2026-11-30", start: "2026-11-01" },
    routines: [
      {
        archived: false,
        color: "green",
        done: 44,
        icon: "home",
        id: "r-1",
        missed: 11,
        name: "House",
        owner: { id: FAMILY, type: OwnerType.FAMILY },
        rate: 80,
        skipped: 3,
      },
      {
        archived: true,
        color: "blue",
        done: 0,
        icon: "dumbbell",
        id: "r-2",
        missed: 1,
        name: "Training",
        owner: { id: ME, type: OwnerType.USER },
        rate: 92,
        skipped: 0,
      },
    ],
    series: [
      {
        done: 21,
        from: "2026-12-01",
        future: false,
        missed: 3,
        to: "2026-12-06",
      },
      {
        done: 19,
        from: "2026-12-07",
        future: false,
        missed: 4,
        to: "2026-12-13",
      },
      {
        done: 0,
        from: "2026-12-28",
        future: true,
        missed: 0,
        to: "2026-12-31",
      },
    ],
    timeZone: "America/Sao_Paulo",
    today: "2026-12-24",
    unowned: { hasTasks: true, missed: 3, skipped: 1 },
    ...patch,
  };
}
