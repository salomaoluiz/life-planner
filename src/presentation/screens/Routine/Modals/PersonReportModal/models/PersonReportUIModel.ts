import {
  RoutinePersonFilter,
  RoutinePersonItem,
  RoutinePersonReport,
} from "@domain/entities/routine/RoutineEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { monthName } from "@screens/Routine/models/dates";
import { Translate } from "@screens/Routine/models/routineSummary";
import { periodTitle } from "@screens/Routine/Summary/models/periodLabels";

export interface PersonDayGroup {
  heading: string;
  rows: PersonRowUI[];
}

export interface PersonRowUI {
  aria: string;
  dueDate: string;
  key: string;
  line: string;
  state: "BY_OTHER" | "DONE" | "MISSED" | "SKIPPED";
  stateLabel: string;
  taskId: string;
  title: string;
}

interface Context {
  languageTag: string;
  meId: string;
  t: Translate;
}

const FILTERS: {
  count: "all" | "covered" | "missed" | "skipped";
  filter: RoutinePersonFilter;
  key: TranslationKeys;
}[] = [
  { count: "all", filter: "ALL", key: "routines.personReport.filter.all" },
  {
    count: "missed",
    filter: "MISSED",
    key: "routines.personReport.filter.missed",
  },
  {
    count: "skipped",
    filter: "SKIPPED",
    key: "routines.personReport.filter.skipped",
  },
  {
    count: "covered",
    filter: "COVERED",
    key: "routines.personReport.filter.covered",
  },
];
const SKIP_REASON_KEYS: Record<string, TranslationKeys> = {
  NO_TIME: "routines.skip.noTime",
  NOT_NEEDED: "routines.skip.notNeeded",
  TRAVELING: "routines.skip.traveling",
};
const NONE = "—";

// Spec 183 FR 21-23: the occurrences of one person of the report: the numbers of the card on the left (or on top), the filter
// chips with their counts and the rows grouped by day. The relation of a row is a line of words; the state is a box, a glyph and a
// word, never only a colour.
class PersonReportUIModel {
  readonly report: RoutinePersonReport;
  get chips(): { count: number; filter: RoutinePersonFilter; label: string }[] {
    const { counts, person } = this.report;

    return FILTERS.filter(
      (item) => item.filter !== "COVERED" || person.coveredOthers !== null,
    ).map((item) => ({
      count: counts[item.count],
      filter: item.filter,
      label: this.ctx.t(item.key, { count: counts[item.count] }),
    }));
  }

  get covering(): null | { by: string; others: string } {
    const { person } = this.report;

    if (person.coveredOthers === null) {
      return null;
    }

    const by = person.coveredByOthers ?? 0;
    const yours = person.kind === "VIEWER";
    const keys = yours
      ? ([
          "routines.summary.person.coveredByOthers",
          "routines.summary.person.coveredByOthersNone",
        ] as const)
      : ([
          "routines.summary.person.coveredByOthersOther",
          "routines.summary.person.coveredByOthersOtherNone",
        ] as const);
    const key = by === 0 ? keys[1] : keys[0];

    return {
      by: this.ctx.t(key, { count: by }),
      others: this.ctx.t("routines.summary.person.coveredOthers", {
        count: person.coveredOthers,
      }),
    };
  }

  get footer(): string {
    return this.report.truncated
      ? this.ctx.t("routines.personReport.truncated", {
          count: this.report.items.length,
        })
      : this.ctx.t("routines.personReport.footer");
  }

  get groups(): PersonDayGroup[] {
    const groups: PersonDayGroup[] = [];

    for (const item of this.report.items) {
      const last = groups[groups.length - 1];
      const row = this.row(item);

      if (last && last.rows[0].dueDate === item.dueDate) {
        last.rows.push(row);
      } else {
        groups.push({ heading: this.dayHeading(item.dueDate), rows: [row] });
      }
    }

    return groups;
  }

  get isEmpty(): boolean {
    return this.report.items.length === 0;
  }

  get load(): null | { fairRatio?: number; label: string; ratio: number } {
    const { person } = this.report;

    if (person.load === null) {
      return null;
    }

    const fair = person.fairShare ?? 0;
    const scale = Math.max(person.load, fair) * 1.1;

    return {
      fairRatio:
        person.fairShare === null || scale <= 0 ? undefined : fair / scale,
      label: this.ctx.t("routines.summary.person.weight", {
        count: person.load,
      }),
      ratio: scale > 0 ? person.load / scale : 0,
    };
  }

  get name(): string {
    const { person } = this.report;

    if (person.kind === "VIEWER") {
      return this.ctx.t("routines.summary.person.you");
    }

    return person.kind === "FORMER_MEMBER" || !person.name
      ? this.ctx.t("routines.summary.person.former")
      : person.name;
  }

  get rate(): { caption: string; title: string; value: string } {
    const { person } = this.report;

    return {
      caption: this.ctx.t("routines.personReport.counts", {
        closed: person.ownDone + person.missed,
        done: person.ownDone,
      }),
      title: this.ctx.t("routines.personReport.rateTitle"),
      value: percent(person.rate),
    };
  }

  get subtitle(): string {
    const period = periodTitle(
      this.report.period,
      this.ctx.languageTag,
      this.ctx.t,
    );

    return this.report.period.current
      ? this.ctx.t("routines.personReport.subtitleUntilToday", { period })
      : period;
  }

  get summaryLine(): string {
    const { t } = this.ctx;
    const { person } = this.report;

    return [
      `${t("routines.summary.person.done")} ${person.done}`,
      `${t("routines.summary.person.skipped")} ${person.skipped}`,
      `${t("routines.summary.person.missed")} ${person.missed}`,
      ...(person.load === null
        ? []
        : [t("routines.summary.person.weight", { count: person.load })]),
    ].join(" · ");
  }

  private readonly ctx: Context;

  constructor(report: RoutinePersonReport, ctx: Context) {
    this.report = report;
    this.ctx = ctx;
  }

  private dayHeading(day: string): string {
    const { languageTag } = this.ctx;
    const weekday = new Intl.DateTimeFormat(languageTag, {
      timeZone: "UTC",
      weekday: "short",
    })
      .format(new Date(`${day}T00:00:00Z`))
      .replace(/\./g, "")
      .toLowerCase();
    const date = Number(day.slice(8, 10));
    const month = monthName(day, languageTag);

    return languageTag.startsWith("en")
      ? `${weekday} ${month} ${date}`
      : `${weekday} ${date} ${month}`;
  }

  private nameOf(userId: null | string): string {
    const { meId, t } = this.ctx;

    if (userId !== null && userId === meId) {
      return t("routines.summary.person.you");
    }

    return (
      (userId !== null ? this.report.people[userId]?.name : null) ??
      t("routines.summary.person.former")
    );
  }

  private relationLine(item: RoutinePersonItem): string {
    const { t } = this.ctx;

    if (item.state === "SKIPPED") {
      const reason = [
        item.skipReasonKey
          ? t(
              SKIP_REASON_KEYS[item.skipReasonKey] ??
                "routines.personReport.item.skipped",
            )
          : "",
        item.skipReason ?? "",
      ]
        .filter(Boolean)
        .join(" · ");

      return reason
        ? t("routines.personReport.item.skippedWhy", { reason })
        : t("routines.personReport.item.skipped");
    }

    if (item.state === "MISSED") {
      return t("routines.personReport.item.missed");
    }

    const ahead =
      item.daysEarly && item.daysEarly > 0
        ? t(pluralKey("routines.personReport.item.ahead", item.daysEarly), {
            count: item.daysEarly,
          })
        : "";
    const base = {
      BY_OTHER_ON_TURN: t("routines.personReport.item.byOther", {
        name: this.nameOf(item.doneById),
      }),
      IN_PLACE_OF: t("routines.personReport.item.inPlaceOf", {
        name: this.nameOf(item.ownerUserId),
      }),
      OWN: t("routines.personReport.item.own"),
      UNOWNED: t("routines.personReport.item.unowned"),
    }[item.relation];

    return [base, ahead].filter(Boolean).join(" · ");
  }

  private row(item: RoutinePersonItem): PersonRowUI {
    const { t } = this.ctx;
    const state =
      item.state === "DONE" && item.relation === "BY_OTHER_ON_TURN"
        ? "BY_OTHER"
        : item.state;
    const stateLabel = t(`routines.personReport.item.state.${state}`);
    const line = `${item.routineName} · ${this.relationLine(item)}`;
    const title = item.taskName;

    return {
      aria: `${title}, ${stateLabel}, ${line}. ${t("routines.personReport.open")}`,
      dueDate: item.dueDate,
      key: `${item.taskId}.${item.dueDate}`,
      line,
      state,
      stateLabel,
      taskId: item.taskId,
      title,
    };
  }
}

function percent(rate: null | number): string {
  return rate === null ? NONE : `${rate}%`;
}

export default PersonReportUIModel;
