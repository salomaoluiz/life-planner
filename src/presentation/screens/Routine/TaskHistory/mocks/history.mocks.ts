import {
  RoutineHistoryDay,
  RoutineHistoryMark,
  RoutineTaskHistory,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";
import { taskFixture } from "@screens/Routine/mocks/fixtures";

import { RoutineTaskHistoryVM } from "../hooks";
import RoutineTaskHistoryUIModel, {
  HistoryContext,
} from "../models/RoutineTaskHistoryUIModel";

export const ME = "u-1";
export const SAM = "u-2";
export const KIM = "u-3";

function translatorOf(table: Record<string, unknown>) {
  return (key: string, params?: Record<string, unknown>) => {
    const value = key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)?.[part],
        table,
      );

    return String(value ?? key).replace(/{{(\w+)}}/g, (_, name: string) =>
      String(params?.[name]),
    );
  };
}

export const tEn = translatorOf({ routines: enUS.translation.routines });
export const tPt = translatorOf({ routines: ptBR.translation.routines });

export function contextFixture(
  patch: Partial<HistoryContext> = {},
): HistoryContext {
  return { languageTag: "en-US", meId: ME, t: tEn, ...patch };
}

export function dayFixture(
  date: string,
  patch: Partial<RoutineHistoryDay> = {},
): RoutineHistoryDay {
  return {
    actions: [],
    date,
    daysEarly: 0,
    daysLate: null,
    kind: "DUE",
    mark: null,
    ownerUserId: SAM,
    reason: null,
    state: "PENDING",
    ...patch,
  };
}

// A daily family task in December 2026 with one day of every look.
export function historyFixture(
  patch: Partial<RoutineTaskHistory> = {},
): RoutineTaskHistory {
  return {
    countFrom: "2026-09-01",
    days: [
      dayFixture("2026-12-08", {
        kind: "OFF_SCHEDULE",
        mark: markFixture({ doneOn: "2026-12-08" }),
        reason: "BEFORE_SCHEDULE_CHANGE",
        state: "DONE",
      }),
      dayFixture("2026-12-18", {
        actions: [],
        daysEarly: 1,
        mark: markFixture({
          doneById: SAM,
          doneOn: "2026-12-17",
          markedAt: "2026-12-17T22:10:00Z",
          markedById: SAM,
          turnUserId: SAM,
        }),
        ownerUserId: SAM,
        state: "DONE",
      }),
      dayFixture("2026-12-19", {
        mark: markFixture({ doneOn: "2026-12-19", turnUserId: KIM }),
        state: "DONE",
      }),
      dayFixture("2026-12-20", {
        mark: markFixture({
          skipReasonKey: "TRAVELING",
          status: "SKIPPED",
        }),
        state: "SKIPPED",
      }),
      dayFixture("2026-12-21", { ownerUserId: KIM, state: "MISSED" }),
      dayFixture("2026-12-22", {
        actions: ["UNDO"],
        mark: markFixture(),
        state: "DONE",
      }),
      dayFixture("2026-12-23", {
        actions: ["MARK_DONE", "SKIP"],
        state: "OVERDUE",
      }),
      dayFixture("2026-12-24", { state: "PENDING" }),
    ],
    month: "2026-12",
    people: {
      [KIM]: { kind: "MEMBER", name: "Kim" },
      [ME]: { kind: "VIEWER", name: "Alex" },
      [SAM]: { kind: "MEMBER", name: "Sam" },
    },
    range: { firstMonth: "2025-12", lastMonth: "2026-12" },
    routine: {
      color: "#112233",
      icon: "home",
      id: "r-1",
      name: "House",
      owner: { id: "f-1", name: "Family One", type: OwnerType.FAMILY },
      readOnly: false,
    },
    stats: {
      closedInLookback: 12,
      coveredCount: 1,
      doers: [
        { count: 5, former: false, name: "Alex", userId: ME },
        { count: 3, former: false, name: "Sam", userId: SAM },
        { count: 1, former: true, name: "", userId: null },
      ],
      period: {
        cutByCountFrom: false,
        done: 11,
        from: "2026-11-25",
        key: "30D",
        missed: 1,
        rate: 92,
        skipped: 1,
        to: "2026-12-24",
        unit: "OCCURRENCE",
      },
      record: {
        capped: false,
        from: "2026-11-06",
        length: 14,
        to: "2026-12-11",
      },
      streak: {
        brokenOn: null,
        capped: false,
        current: 4,
        since: "2026-12-16",
      },
    },
    task: {
      ...taskFixture({
        assigneeIds: [ME, SAM],
        frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
        id: "t-1",
        scheduleChangedOn: null,
        startDate: "2026-09-01",
        time: { kind: "EXACT", time: "20:00" },
      }),
      archivedOn: null,
    },
    timeZone: "America/Sao_Paulo",
    today: "2026-12-24",
    ...patch,
  };
}

export function historyVm(
  patch: Partial<RoutineTaskHistoryVM> = {},
  history: Partial<RoutineTaskHistory> = {},
): RoutineTaskHistoryVM {
  const model = modelFixture(history);

  return {
    actionError: undefined,
    actionPending: false,
    defaultDate: model.newestClosedDate,
    detail: null,
    detailDefault: model.newestClosedDate
      ? model.dayDetail(model.newestClosedDate)
      : null,
    errorKey: undefined,
    isLoading: false,
    meId: ME,
    model,
    onBack: jest.fn(),
    onCloseDay: jest.fn(),
    onEdit: jest.fn(),
    onMarkDone: jest.fn(),
    onNextMonth: jest.fn(),
    onOpenComments: jest.fn(),
    onPeriod: jest.fn(),
    onPrevMonth: jest.fn(),
    onRetry: jest.fn(),
    onSelect: jest.fn(),
    onSkip: jest.fn(),
    onUndo: jest.fn(),
    period: "30D",
    selected: null,
    selectedDefault: model.newestClosedDate,
    taskId: "t-1",
    ...patch,
  } as RoutineTaskHistoryVM;
}

export function markFixture(
  patch: Partial<RoutineHistoryMark> = {},
): RoutineHistoryMark {
  return {
    doneById: ME,
    doneOn: "2026-12-22",
    markedAt: "2026-12-22T22:42:00Z",
    markedById: ME,
    note: null,
    skipReason: null,
    skipReasonKey: null,
    status: "DONE",
    turnUserId: ME,
    ...patch,
  };
}

export function modelFixture(
  patch: Partial<RoutineTaskHistory> = {},
  context: Partial<HistoryContext> = {},
): RoutineTaskHistoryUIModel {
  return new RoutineTaskHistoryUIModel(
    historyFixture(patch),
    contextFixture(context),
  );
}
