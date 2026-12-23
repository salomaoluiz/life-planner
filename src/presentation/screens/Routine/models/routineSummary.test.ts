import { TaskFrequency } from "@domain/entities/routine/RoutineEntities";
import { ScheduledTask } from "@domain/services/routine/routineSchedule";
import { translations } from "@presentation/i18n/translations";

import {
  formatMonthDay,
  routineDetailLine,
  routineFrequencySummary,
  routineSummaryLine,
  routineTimeLabel,
  SummaryContext,
  Translate,
  weekdaysText,
} from "./routineSummary";

function context(locale: "en-US" | "pt-BR"): SummaryContext {
  function t(...[key, params]: Parameters<Translate>) {
    const text = key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)?.[part],
        translations[locale].translation,
      );

    return String(text).replace(/{{(\w+)}}/g, (_match, name) =>
      String(params?.[name] ?? ""),
    );
  }

  return { languageTag: locale, t };
}

const en = context("en-US");
const pt = context("pt-BR");

describe("routineFrequencySummary (FR 25)", () => {
  it.each([
    [
      { interval: 1, kind: "INTERVAL", unit: "DAY" },
      "2026-12-21",
      "Every day",
      "Todo dia",
    ],
    [
      { interval: 3, kind: "INTERVAL", unit: "DAY" },
      "2026-12-21",
      "Every 3 days",
      "A cada 3 dias",
    ],
    [
      { interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays: [1, 3, 5] },
      "2026-12-21",
      "Mon, Wed, Fri",
      "Seg, Qua, Sex",
    ],
    [
      { interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [6] },
      "2026-12-21",
      "Every 2 weeks, on Sat",
      "A cada 2 semanas, no sábado",
    ],
    [
      { interval: 1, kind: "INTERVAL", unit: "MONTH" },
      "2026-12-21",
      "Every month on day 21",
      "Todo mês, no dia 21",
    ],
    [
      { interval: 3, kind: "INTERVAL", unit: "MONTH" },
      "2026-12-21",
      "Every 3 months on day 21",
      "A cada 3 meses, no dia 21",
    ],
    [
      { interval: 1, kind: "INTERVAL", unit: "YEAR" },
      "2026-12-21",
      "Every year on Dec 21",
      "Todo ano, em 21 dez",
    ],
    [
      { interval: 2, kind: "INTERVAL", unit: "YEAR" },
      "2026-12-21",
      "Every 2 years on Dec 21",
      "A cada 2 anos, em 21 dez",
    ],
    [
      { kind: "TIMES_PER_WEEK", timesPerWeek: 1 },
      "2026-12-21",
      "1 time a week",
      "1 vez por semana",
    ],
    [
      { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
      "2026-12-21",
      "2 times a week",
      "2 vezes por semana",
    ],
    [{ kind: "ONCE" }, "2026-12-28", "Once, Mon Dec 28", "Uma vez, Seg 28 dez"],
  ] as [TaskFrequency, string, string, string][])(
    "SHOULD word %j in both languages",
    (frequency, start, english, portuguese) => {
      expect(routineFrequencySummary(frequency, start, en)).toBe(english);
      expect(routineFrequencySummary(frequency, start, pt)).toBe(portuguese);
    },
  );
});

describe("routineTimeLabel AND routineSummaryLine", () => {
  it("SHOULD label the three time kinds", () => {
    expect(routineTimeLabel({ kind: "EXACT", time: "20:00" }, en.t)).toBe(
      "20:00",
    );
    expect(routineTimeLabel({ kind: "PERIOD", period: "MORNING" }, en.t)).toBe(
      "Morning",
    );
    expect(
      routineTimeLabel({ kind: "PERIOD", period: "AFTERNOON" }, pt.t),
    ).toBe("Tarde");
    expect(routineTimeLabel({ kind: "ANY" }, pt.t)).toBe("Qualquer hora");
  });

  it("SHOULD join the frequency and the time with a dot", () => {
    expect(
      routineSummaryLine(
        {
          frequency: {
            interval: 1,
            kind: "INTERVAL",
            unit: "WEEK",
            weekdays: [1, 3, 5],
          },
          startDate: "2026-12-21",
          time: { kind: "EXACT", time: "20:00" },
        },
        en,
      ),
    ).toBe("Mon, Wed, Fri · 20:00");
  });
});

describe("routineDetailLine", () => {
  const weekly: ScheduledTask = {
    endDate: null,
    frequency: {
      interval: 1,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [1, 3, 5],
    },
    startDate: "2026-12-21",
  };

  it("SHOULD list today and the next two dates", () => {
    expect(routineDetailLine(weekly, "2026-12-21", en)).toBe(
      "Next: today, Wed 23, Fri 25",
    );
    expect(routineDetailLine(weekly, "2026-12-21", pt)).toBe(
      "Próximas: hoje, Qua 23, Sex 25",
    );
  });

  it("SHOULD use the day and month for dates past a week", () => {
    expect(
      routineDetailLine(
        {
          endDate: null,
          frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
          startDate: "2026-12-21",
        },
        "2026-12-21",
        en,
      ),
    ).toBe("Next: today, Mar 21, Jun 21");
  });

  it("SHOULD say the week rule AND the one-time rule", () => {
    expect(
      routineDetailLine(
        {
          endDate: null,
          frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
          startDate: "2026-12-21",
        },
        "2026-12-21",
        en,
      ),
    ).toBe("Week of Mon–Sun");
    expect(
      routineDetailLine(
        { endDate: null, frequency: { kind: "ONCE" }, startDate: "2026-12-28" },
        "2026-12-21",
        pt,
      ),
    ).toBe("Some depois desse dia");
  });

  it("SHOULD say there is nothing coming WHEN the task has ended", () => {
    expect(
      routineDetailLine({ ...weekly, endDate: "2026-12-22" }, "2026-12-30", en),
    ).toBe("No upcoming dates");
  });
});

describe("helpers", () => {
  it("SHOULD format a month and day in the order of the language", () => {
    expect(formatMonthDay("2026-12-21", "en-US")).toBe("Dec 21");
    expect(formatMonthDay("2026-12-21", "pt-BR")).toBe("21 dez");
  });

  it("SHOULD list weekday names", () => {
    expect(weekdaysText([1, 7], en.t)).toBe("Mon, Sun");
  });
});
