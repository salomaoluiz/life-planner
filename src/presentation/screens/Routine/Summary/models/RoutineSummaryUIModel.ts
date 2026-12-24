import { StackedColumn } from "@components/StackedColumns";
import {
  RoutineReport,
  RoutineReportAlert,
  RoutineReportPerson,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { monthName } from "@screens/Routine/models/dates";
import { Translate } from "@screens/Routine/models/routineSummary";

import {
  bucketLabel,
  canShift,
  periodSubtitle,
  periodTitle,
  previousLabel,
  weekRange,
} from "./periodLabels";

export type PersonTone = "accent" | "income" | "warning";

export interface SummaryAlertLine {
  key: string;
  tail: string;
  taskId: string;
  text: string;
}

export interface SummaryHighlightRow {
  key: string;
  name: string;
  taskId: string;
  value: string;
}

export interface SummaryPersonCard {
  aria: string;
  covered: string | undefined;
  coveredBy: string | undefined;
  done: string;
  fairRatio: number | undefined;
  loadRatio: number | undefined;
  loadText: string | undefined;
  missed: string;
  name: string;
  rate: string;
  skipped: string;
  tone: PersonTone;
  userKey: string;
}

export interface SummaryRoutineRow {
  archived: string | undefined;
  icon: string;
  id: string;
  missed: string;
  name: string;
  owner: string | undefined;
  rate: string;
  ratio: number;
  tint: string;
}

export interface SummaryTile {
  caption?: string;
  value: string;
}

interface Context {
  languageTag: string;
  meId: string;
  t: Translate;
}

const TONES: PersonTone[] = ["accent", "warning", "income"];
const DASH_RADIUS = { compact: 5, wide: 6 };
const LOAD_HEADROOM = 1.1;
const NONE = "—";

// Spec 183 section 8: the report as the Summary screen draws it. The client never recomputes a number: it formats the API
// ones, keeps the order the API sent (viewer first, then alphabetical: never re-sorted) and names the empty states.
class RoutineSummaryUIModel {
  readonly report: RoutineReport;
  get alerts(): SummaryAlertLine[] {
    return this.report.highlights.alerts.map((alert) => ({
      key: `${alert.taskId}-${alert.from}`,
      tail: this.alertTail(alert),
      taskId: alert.taskId,
      text: this.alertText(alert),
    }));
  }

  get alertsEmpty(): string {
    return this.ctx.t(
      this.report.period.kind === "WEEK"
        ? "routines.summary.highlights.noAlertWeek"
        : "routines.summary.highlights.noAlertMonth",
    );
  }

  get arrows(): { next: boolean; prev: boolean } {
    const { range, start } = this.report.period;
    const kind = this.report.period.kind;

    return {
      next: canShift(range, start, kind, 1),
      prev: canShift(range, start, kind, -1),
    };
  }

  get heading(): string {
    return this.ctx.t(
      this.report.owners.some((owner) => owner.type === OwnerType.FAMILY)
        ? "routines.summary.overview.family"
        : "routines.summary.overview.generic",
    );
  }

  get mostMissed(): SummaryHighlightRow[] {
    return this.report.highlights.mostMissed.map((item) => ({
      key: item.taskId,
      name: item.name,
      taskId: item.taskId,
      value: String(item.missed),
    }));
  }

  get people(): SummaryPersonCard[] {
    const { t } = this.ctx;
    const loads = this.report.people.map((person) => person.load ?? 0);
    const scale =
      Math.max(0, ...loads, this.report.fairShare ?? 0) * LOAD_HEADROOM;

    return this.report.people.map((person, index) =>
      this.card(person, index, scale, t),
    );
  }

  get period(): { subtitle: string; title: string } {
    const { languageTag, t } = this.ctx;

    return {
      subtitle: periodSubtitle(
        this.report.period,
        this.report.today,
        languageTag,
        t,
      ),
      title: periodTitle(this.report.period, languageTag, t),
    };
  }

  get routineRows(): SummaryRoutineRow[] {
    const { t } = this.ctx;
    const showOwner = this.report.owners.length > 1;

    return this.report.routines.map((routine) => {
      const owner = this.report.owners.find(
        (candidate) => candidate.id === routine.owner.id,
      );

      return {
        archived: routine.archived
          ? t("routines.summary.routines.archived")
          : undefined,
        icon: routine.icon,
        id: routine.id,
        missed: t(
          pluralKey("routines.summary.routines.missed", routine.missed),
          {
            count: routine.missed,
          },
        ),
        name: routine.name,
        owner: showOwner
          ? (owner?.name ?? t("routines.today.chipPersonal"))
          : undefined,
        rate: percent(routine.rate),
        ratio: (routine.rate ?? 0) / 100,
        tint: routine.color,
      };
    });
  }

  get states(): { noRoutines: boolean; nothingClosed: boolean } {
    const { overview } = this.report;

    return {
      noRoutines: !this.report.hasRoutines,
      nothingClosed:
        this.report.hasRoutines &&
        overview.done + overview.missed + overview.skipped === 0,
    };
  }

  get streaks(): SummaryHighlightRow[] {
    const { t } = this.ctx;

    return this.report.highlights.streaks.map((item) => ({
      key: item.taskId,
      name: item.name,
      taskId: item.taskId,
      value:
        item.unit === "WEEK"
          ? t(
              pluralKey("routines.summary.highlights.streakWeeks", item.length),
              {
                count: item.length,
              },
            )
          : t("routines.summary.highlights.streakValue", {
              count: item.length,
            }),
    }));
  }

  get tiles(): {
    done: SummaryTile;
    missed: SummaryTile;
    rate: SummaryTile;
    skipped: SummaryTile;
  } {
    const { overview, period, previous } = this.report;
    const { languageTag, t } = this.ctx;
    const label = previousLabel(period.kind, previous.start, languageTag, t);
    const whole = this.wholeKey(period.current, period.kind);
    const caption = (count: number) =>
      this.previousCaption(whole, count, label);
    const count = (value: number) => this.countText(value);

    return {
      done: {
        caption: caption(overview.previous.done),
        value: count(overview.done),
      },
      missed: {
        caption: caption(overview.previous.missed),
        value: count(overview.missed),
      },
      rate: { caption: this.delta(label), value: percent(overview.rate) },
      skipped: {
        caption: t("routines.summary.overview.skippedHint"),
        value: count(overview.skipped),
      },
    };
  }

  get unowned(): null | { body: string; count: string } {
    const { unowned } = this.report;

    if (!unowned?.hasTasks) {
      return null;
    }

    return {
      body: this.ctx.t("routines.summary.unowned.body"),
      count: this.ctx.t(
        pluralKey("routines.summary.unowned.missed", unowned.missed),
        {
          count: unowned.missed,
        },
      ),
    };
  }

  private readonly ctx: Context;

  constructor(report: RoutineReport, ctx: Context) {
    this.report = report;
    this.ctx = ctx;
  }

  chartFor(compact: boolean): {
    accessibilityLabel: string;
    columns: StackedColumn[];
    title: string;
  } {
    const { kind } = this.report.period;
    const { languageTag, t } = this.ctx;
    const title = t(
      kind === "WEEK"
        ? "routines.summary.chart.byDay"
        : "routines.summary.chart.byWeek",
    );
    const radius = compact ? DASH_RADIUS.compact : DASH_RADIUS.wide;
    const values: string[] = [];
    const columns = this.report.series.map((bucket): StackedColumn => {
      const label = bucketLabel(bucket, kind, languageTag);
      const empty = bucket.done + bucket.missed === 0;
      const waiting = bucket.future && empty;

      values.push(
        waiting
          ? `${label}: ${t("routines.summary.chart.future")}`
          : t("routines.summary.chart.value", {
              done: bucket.done,
              label,
              missed: bucket.missed,
            }),
      );

      return {
        dimmed: bucket.future,
        key: bucket.from,
        label,
        placeholder: waiting,
        segments: [
          { radius: 0, tone: "income", value: bucket.done },
          { dashed: true, radius, tone: "expense", value: bucket.missed },
        ],
        topLabel: waiting ? NONE : `${bucket.done} · ${bucket.missed}`,
      };
    });

    return {
      accessibilityLabel: t("routines.summary.chart.aria", {
        title,
        values: values.join("; "),
      }),
      columns,
      title,
    };
  }

  private alertTail(alert: RoutineReportAlert): string {
    const { t } = this.ctx;

    if (alert.endedOn === null) {
      return t("routines.summary.highlights.alertOpen");
    }

    const date = shortDay(alert.endedOn, this.ctx.languageTag);

    return alert.endedState === "SKIPPED"
      ? t("routines.summary.highlights.alertEndedSkipped", { date })
      : t("routines.summary.highlights.alertEnded", {
          date,
          name: this.nameOf(alert.endedById),
        });
  }

  private alertText(alert: RoutineReportAlert): string {
    const { languageTag, t } = this.ctx;
    const range = weekRange(alert.from, alert.to, languageTag);
    const yours = alert.userId !== null && alert.userId === this.ctx.meId;

    return t(
      yours
        ? "routines.summary.highlights.alertYours"
        : "routines.summary.highlights.alert",
      {
        count: alert.count,
        from: range.from,
        name: this.nameOf(alert.userId),
        task: alert.name,
        to: range.to,
      },
    );
  }

  private card(
    person: RoutineReportPerson,
    index: number,
    scale: number,
    t: Translate,
  ): SummaryPersonCard {
    const viewer = person.kind === "VIEWER";
    const name = this.nameOfPerson(person);
    const rate = percent(person.rate);
    const covering = person.coveredOthers !== null;
    const by = person.coveredByOthers ?? 0;
    const byKey = viewer
      ? [
          "routines.summary.person.coveredByOthers",
          "routines.summary.person.coveredByOthersNone",
        ]
      : [
          "routines.summary.person.coveredByOthersOther",
          "routines.summary.person.coveredByOthersOtherNone",
        ];

    return {
      aria: t("routines.summary.person.aria", {
        done: person.done,
        missed: person.missed,
        name,
        rate,
      }),
      covered: covering
        ? t("routines.summary.person.coveredOthers", {
            count: person.coveredOthers,
          })
        : undefined,
      coveredBy: covering
        ? t((by === 0 ? byKey[1] : byKey[0]) as TranslationKeys, { count: by })
        : undefined,
      done: String(person.done),
      fairRatio:
        person.load !== null && this.report.fairShare !== null && scale > 0
          ? this.report.fairShare / scale
          : undefined,
      loadRatio:
        person.load !== null && scale > 0 ? person.load / scale : undefined,
      loadText:
        person.load === null
          ? undefined
          : t("routines.summary.person.weight", { count: person.load }),
      missed: String(person.missed),
      name,
      rate,
      skipped: String(person.skipped),
      tone: TONES[index % TONES.length],
      userKey: person.userKey,
    };
  }

  // Nothing closed yet: the numbers read "—" (FR 20), the captions keep the previous period.
  private countText(value: number): string {
    return this.states.nothingClosed ? NONE : String(value);
  }

  private delta(previous: string): string | undefined {
    const delta = this.report.overview.rateDelta;
    const { t } = this.ctx;

    if (delta === null) {
      return undefined;
    }

    if (delta === 0) {
      return t("routines.summary.delta.same", { previous });
    }

    return t(
      pluralKey(
        delta > 0 ? "routines.summary.delta.up" : "routines.summary.delta.down",
        Math.abs(delta),
      ),
      { count: Math.abs(delta), previous },
    );
  }

  private nameOf(userId: null | string): string {
    const { meId, t } = this.ctx;

    if (userId !== null && userId === meId) {
      return t("routines.summary.person.you");
    }

    return (
      this.report.people.find((person) => person.userId === userId)?.name ??
      t("routines.summary.person.former")
    );
  }

  private nameOfPerson(person: RoutineReportPerson): string {
    if (person.kind === "VIEWER") {
      return this.ctx.t("routines.summary.person.you");
    }

    return person.kind === "FORMER_MEMBER" || !person.name
      ? this.ctx.t("routines.summary.person.former")
      : person.name;
  }

  private previousCaption(
    key: TranslationKeys,
    count: number,
    previous: string,
  ): string {
    return this.ctx.t(key, { count, previous });
  }

  private wholeKey(current: boolean, kind: "MONTH" | "WEEK"): TranslationKeys {
    if (!current) {
      return "routines.summary.previous.value";
    }

    return kind === "WEEK"
      ? "routines.summary.previous.wholeWeek"
      : "routines.summary.previous.wholeMonth";
  }
}

function percent(rate: null | number): string {
  return rate === null ? NONE : `${rate}%`;
}

function shortDay(day: string, languageTag: string): string {
  const dayNumber = Number(day.slice(8, 10));
  const month = monthName(day, languageTag);

  return languageTag.startsWith("en")
    ? `${month} ${dayNumber}`
    : `${dayNumber} ${month}`;
}

export default RoutineSummaryUIModel;
