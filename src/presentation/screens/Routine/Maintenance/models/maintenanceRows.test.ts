import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import { maintenanceFixture } from "../mocks/maintenance.fixtures";
import { roomChipsOf, toMaintenanceSections, totalOf } from "./maintenanceRows";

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

const tEn = translatorOf({ routines: enUS.translation.routines });
const tPt = translatorOf({ routines: ptBR.translation.routines });

function sections(roomFilter = "ALL", lang: "en" | "pt" = "en") {
  return toMaintenanceSections({
    languageTag: lang === "en" ? "en-US" : "pt-BR",
    maintenance: maintenanceFixture(),
    roomFilter,
    t: lang === "en" ? tEn : tPt,
  });
}

it("SHOULD build Overdue, Next 30 days AND Later with their counts, Overdue in danger", () => {
  const result = sections();

  expect(result.map((section) => section.key)).toEqual([
    "overdue",
    "soon",
    "later",
  ]);
  expect(result.map((section) => section.count)).toEqual([
    "1 task",
    "1 task",
    "1 task",
  ]);
  expect(result[0]).toMatchObject({
    danger: true,
    label: "OVERDUE · 1",
    title: "Overdue",
  });
  expect(result[1].danger).toBe(false);
});

it("SHOULD say the last and next time of an overdue task counting from the last time (the artboard strings)", () => {
  const row = sections()[0].rows[0];

  expect(row.last).toEqual({
    sub: "Done 134 days ago · Ana",
    value: "08/12/2026",
  });
  expect(row.next).toEqual({
    sub: "was 11/12/2026",
    tone: "danger",
    value: "Overdue for 42 days",
  });
  expect(row.meta).toBe("every 3 months · counts from the last time · Home");
  expect(row.metaCompact).toBe("Living room · every 3 months");
  expect(row.lastCompact).toBe("Last: 08/12 · Ana");
  expect(row.nextCompact).toEqual({
    tone: "danger",
    value: "Overdue for 42 days",
  });
  expect(row.dueDate).toBe("2026-11-12");
  expect(row.room).toEqual({
    dot: "violet",
    icon: "sofa",
    name: "Living room",
  });
});

it("SHOULD say due in N days in amber within 30 days AND a fixed schedule with its day", () => {
  const row = sections()[1].rows[0];

  expect(row.next).toEqual({
    sub: "01/15/2027",
    tone: "warning",
    value: "Due in 22 days",
  });
  expect(row.nextCompact.value).toBe("Due in 22 days (01/15)");
  expect(row.meta).toBe("every 3 months · fixed schedule (day 15) · Home");
});

it("SHOULD say never recorded with the date given, no room AND a default tone later than 30 days", () => {
  const row = sections()[2].rows[0];

  expect(row.last).toEqual({
    sub: "given: 12/01/2026",
    value: "Never recorded",
  });
  expect(row.next.tone).toBe("default");
  expect(row.room.name).toBe("No room");
  expect(row.room.dot).toBeNull();
  expect(row.meta).toContain("every year");
});

it("SHOULD read the strings in Portuguese", () => {
  const row = sections("ALL", "pt")[0].rows[0];

  expect(row.last.value).toBe("12/08/2026");
  expect(row.last.sub).toBe("Feita há 134 dias · Ana");
  expect(row.next.value).toBe("Atrasada há 42 dias");
  expect(row.meta).toBe("a cada 3 meses · conta da última vez · Home");
});

it("SHOULD keep one room OR the tasks with no room", () => {
  expect(sections("room-2").map((section) => section.key)).toEqual(["soon"]);
  expect(sections("NONE").map((section) => section.key)).toEqual(["later"]);
});

it("SHOULD list the room chips: all, the rooms in use AND no room", () => {
  const chips = roomChipsOf(maintenanceFixture(), tEn);

  expect(chips.map((chip) => chip.id)).toEqual([
    "ALL",
    "room-1",
    "room-2",
    "NONE",
  ]);
  expect(chips[0].label).toBe("All rooms");
  expect(chips[3].label).toBe("No room");
  expect(totalOf(maintenanceFixture())).toBe(3);
});

it("SHOULD say today AND no next date", () => {
  const maintenance = maintenanceFixture();

  maintenance.sections.soon[0] = {
    ...maintenance.sections.soon[0],
    next: { daysUntil: 0, dueDate: "2026-12-24", state: "PENDING" },
  };
  maintenance.sections.later[0] = {
    ...maintenance.sections.later[0],
    next: null,
  };

  const result = toMaintenanceSections({
    languageTag: "en-US",
    maintenance,
    roomFilter: "ALL",
    t: tEn,
  });

  expect(result[1].rows[0].next.value).toBe("Today");
  expect(result[1].rows[0].nextCompact.value).toBe("Today (12/24)");
  expect(result[2].rows[0].next.value).toBe("No next date");
  expect(result[2].rows[0].dueDate).toBeNull();
});

it("SHOULD carry the stock items AND the mode of the task for the chips (spec 186)", () => {
  const rows = sections().flatMap((section) => section.rows);

  expect(rows.every((row) => Array.isArray(row.stockItems))).toBe(true);
  expect(rows[0].stockMode).toBe("AUTO");
});
