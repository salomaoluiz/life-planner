import {
  RoutinePersonItem,
  RoutinePersonRelation,
  RoutinePersonReport,
  RoutineReport,
  RoutineReportAlert,
  RoutineReportBucket,
  RoutineReportCounts,
  RoutineReportKind,
  RoutineReportPeriod,
  RoutineReportPerson,
  RoutineReportRoutine,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

const RELATIONS: RoutinePersonRelation[] = [
  "BY_OTHER_ON_TURN",
  "IN_PLACE_OF",
  "OWN",
  "UNOWNED",
];

// Spec 183 section 7: the report and the person report. Every nullable field of the contract maps to `null`; an unknown
// relation falls back to `OWN` and an unknown owner type to the family.
class RoutineReportModel {
  static toAlert(data: Json): RoutineReportAlert {
    return {
      count: Number(data.count ?? 0),
      endedById: nullableString(data.endedById),
      endedOn: nullableString(data.endedOn),
      endedState:
        data.endedState === "DONE" || data.endedState === "SKIPPED"
          ? data.endedState
          : null,
      from: String(data.from ?? ""),
      name: String(data.name ?? ""),
      taskId: String(data.taskId ?? ""),
      to: String(data.to ?? ""),
      userId: nullableString(data.userId),
    };
  }

  static toBucket(data: Json): RoutineReportBucket {
    return {
      done: Number(data.done ?? 0),
      from: String(data.from),
      future: data.future === true,
      missed: Number(data.missed ?? 0),
      to: String(data.to),
    };
  }

  static toCounts(data: Json): RoutineReportCounts {
    return {
      done: Number(data.done ?? 0),
      missed: Number(data.missed ?? 0),
      rate: nullableNumber(data.rate),
      skipped: Number(data.skipped ?? 0),
    };
  }

  static toItem(data: Json): RoutinePersonItem {
    return {
      daysEarly: nullableNumber(data.daysEarly),
      doneById: nullableString(data.doneById),
      dueDate: String(data.dueDate),
      ownerUserId: nullableString(data.ownerUserId),
      relation: RELATIONS.includes(data.relation as RoutinePersonRelation)
        ? (data.relation as RoutinePersonRelation)
        : "OWN",
      routineColor: String(data.routineColor ?? ""),
      routineIcon: String(data.routineIcon ?? ""),
      routineId: String(data.routineId ?? ""),
      routineName: String(data.routineName ?? ""),
      skipReason: nullableString(data.skipReason),
      skipReasonKey: nullableString(data.skipReasonKey),
      state:
        data.state === "SKIPPED" || data.state === "MISSED"
          ? data.state
          : "DONE",
      taskId: String(data.taskId),
      taskName: String(data.taskName ?? ""),
    };
  }

  static toPeriod(data: Json): RoutineReportPeriod {
    const range = (data.range ?? {}) as Json;

    return {
      countUntil: String(data.countUntil),
      current: data.current === true,
      end: String(data.end),
      kind: RoutineReportModel.toKind(data.kind),
      range: {
        first: String(range.first ?? ""),
        last: String(range.last ?? ""),
      },
      start: String(data.start),
    };
  }

  static toPerson(data: Json): RoutineReportPerson {
    const kind =
      data.kind === "VIEWER" || data.kind === "FORMER_MEMBER"
        ? data.kind
        : "MEMBER";
    const userId = nullableString(data.userId);

    return {
      coveredByOthers: nullableNumber(data.coveredByOthers),
      coveredOthers: nullableNumber(data.coveredOthers),
      done: Number(data.done ?? 0),
      kind,
      load: nullableNumber(data.load),
      missed: Number(data.missed ?? 0),
      name: nullableString(data.name),
      ownDone: Number(data.ownDone ?? 0),
      rate: nullableNumber(data.rate),
      skipped: Number(data.skipped ?? 0),
      userId,
      userKey: String(data.formerKey ?? userId ?? ""),
    };
  }

  static toPersonReport(data: Json): RoutinePersonReport {
    const counts = (data.counts ?? {}) as Json;
    const people = (data.people ?? {}) as Record<string, Json>;
    const full = RoutineReportModel.toPeriod((data.period ?? {}) as Json);
    const person = (data.person ?? {}) as Json;

    return {
      counts: {
        all: Number(counts.all ?? 0),
        covered: Number(counts.covered ?? 0),
        missed: Number(counts.missed ?? 0),
        skipped: Number(counts.skipped ?? 0),
      },
      items: list(data.items).map((item) => RoutineReportModel.toItem(item)),
      people: Object.fromEntries(
        Object.entries(people).map(([id, value]) => [
          id,
          {
            kind: value.kind === "VIEWER" ? "VIEWER" : "MEMBER",
            name: nullableString(value.name),
          },
        ]),
      ),
      period: {
        countUntil: full.countUntil,
        current: full.current,
        end: full.end,
        kind: full.kind,
        start: full.start,
      },
      person: {
        ...RoutineReportModel.toPerson(person),
        fairShare: nullableNumber(person.fairShare),
      },
      timeZone: typeof data.timeZone === "string" ? data.timeZone : undefined,
      today: String(data.today),
      truncated: data.truncated === true,
    };
  }

  static toReport(data: Json): RoutineReport {
    const overview = (data.overview ?? {}) as Json;
    const highlights = (data.highlights ?? {}) as Json;
    const previous = (data.previous ?? {}) as Json;
    const unowned = data.unowned as Json | null | undefined;

    return {
      fairShare: nullableNumber(data.fairShare),
      hasRoutines: data.hasRoutines === true,
      highlights: {
        alerts: list(highlights.alerts).map((alert) =>
          RoutineReportModel.toAlert(alert),
        ),
        mostMissed: list(highlights.mostMissed).map((item) => ({
          missed: Number(item.missed ?? 0),
          name: String(item.name ?? ""),
          routineId: String(item.routineId ?? ""),
          taskId: String(item.taskId ?? ""),
        })),
        streaks: list(highlights.streaks).map((item) => ({
          capped: item.capped === true,
          length: Number(item.length ?? 0),
          name: String(item.name ?? ""),
          routineId: String(item.routineId ?? ""),
          taskId: String(item.taskId ?? ""),
          unit: item.unit === "WEEK" ? "WEEK" : "OCCURRENCE",
        })),
      },
      overview: {
        ...RoutineReportModel.toCounts(overview),
        previous: RoutineReportModel.toCounts(
          (overview.previous ?? {}) as Json,
        ),
        rateDelta: nullableNumber(overview.rateDelta),
      },
      owners: list(data.owners).map((owner) => ({
        id: String(owner.id),
        name: nullableString(owner.name),
        type: owner.type === "USER" ? OwnerType.USER : OwnerType.FAMILY,
      })),
      people: list(data.people).map((person) =>
        RoutineReportModel.toPerson(person),
      ),
      period: RoutineReportModel.toPeriod((data.period ?? {}) as Json),
      previous: { end: String(previous.end), start: String(previous.start) },
      routines: list(data.routines).map((routine) =>
        RoutineReportModel.toRoutine(routine),
      ),
      series: list(data.series).map((bucket) =>
        RoutineReportModel.toBucket(bucket),
      ),
      timeZone: typeof data.timeZone === "string" ? data.timeZone : undefined,
      today: String(data.today),
      unowned: unowned
        ? {
            hasTasks: unowned.hasTasks === true,
            missed: Number(unowned.missed ?? 0),
            skipped: Number(unowned.skipped ?? 0),
          }
        : null,
    };
  }

  static toRoutine(data: Json): RoutineReportRoutine {
    const owner = (data.owner ?? {}) as Json;

    return {
      archived: data.archived === true,
      color: String(data.color ?? ""),
      done: Number(data.done ?? 0),
      icon: String(data.icon ?? ""),
      id: String(data.id),
      missed: Number(data.missed ?? 0),
      name: String(data.name ?? ""),
      owner: {
        id: String(owner.id ?? ""),
        type: owner.type === "USER" ? OwnerType.USER : OwnerType.FAMILY,
      },
      rate: nullableNumber(data.rate),
      skipped: Number(data.skipped ?? 0),
    };
  }

  private static toKind(value: unknown): RoutineReportKind {
    return value === "MONTH" ? "MONTH" : "WEEK";
  }
}

function list(value: unknown): Json[] {
  return Array.isArray(value) ? (value as Json[]) : [];
}

function nullableNumber(value: unknown): null | number {
  return value === null || value === undefined ? null : Number(value);
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default RoutineReportModel;
