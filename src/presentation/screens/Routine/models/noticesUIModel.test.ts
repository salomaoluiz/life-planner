import { RoutineNotices } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import {
  subLabel,
  subtitleOf,
  toNoticeChips,
  toNoticeRows,
  whenLabel,
} from "./noticesUIModel";

function t(key: string, params?: Record<string, unknown>) {
  return `${key}${params ? JSON.stringify(params) : ""}`;
}

const notices: RoutineNotices = {
  muted: false,
  quiet: { end: "07:00", start: "22:00" },
  routine: {
    id: "r-1",
    name: "Casa",
    ownerName: "Silva",
    ownerType: OwnerType.FAMILY,
  },
  timeZone: "America/Sao_Paulo",
  types: [
    { enabled: true, type: "ROUTINE_SWAP" },
    { enabled: false, type: "ROUTINE_ALERT" },
  ],
  upcoming: [
    {
      dueDate: "2026-12-24",
      skipped: null,
      takenBy: null,
      taskId: "t-1",
      taskName: "Regar",
      time: "19:00",
      whose: "ANY_MEMBER",
    },
    {
      dueDate: "2026-12-25",
      skipped: "SWAPPED_AWAY",
      takenBy: { id: "u-2", name: "Marina" },
      taskId: "t-2",
      taskName: "Lixo",
      time: "20:00",
      whose: "MINE",
    },
    {
      dueDate: "2026-12-26",
      skipped: "QUIET_HOURS",
      takenBy: null,
      taskId: "t-3",
      taskName: "Varrer",
      time: "06:30",
      whose: "MINE",
    },
  ],
};

it("SHOULD say Today for today AND the weekday and day for the others", () => {
  expect(whenLabel(notices.upcoming[0], "2026-12-24", t)).toContain(
    "routines.notices.when.today",
  );
  expect(whenLabel(notices.upcoming[1], "2026-12-24", t)).toContain(
    "routines.notices.when.weekday",
  );
  expect(whenLabel(notices.upcoming[1], "2026-12-24", t)).toContain(
    "routines.weekday.short.5 25",
  );
});

it("SHOULD explain a greyed row by its reason AND an open row by whose it is", () => {
  expect(subLabel(notices.upcoming[0], t)).toBe(
    "routines.notices.whose.ANY_MEMBER",
  );
  expect(subLabel(notices.upcoming[1], t)).toContain("Marina");
  expect(subLabel(notices.upcoming[2], t)).toBe(
    "routines.notices.quietSkipped",
  );
});

it("SHOULD build the rows with the greyed flag", () => {
  const rows = toNoticeRows(notices, "2026-12-24", t);

  expect(rows.map((row) => row.greyed)).toEqual([false, true, true]);
  expect(rows[0]).toEqual(
    expect.objectContaining({
      dueDate: "2026-12-24",
      taskId: "t-1",
      title: "Regar",
    }),
  );
});

it("SHOULD name the chips long on the dialog AND short on the sheet", () => {
  expect(toNoticeChips(notices, false, t)[0].label).toBe(
    "routines.notices.chip.ROUTINE_SWAP",
  );
  expect(toNoticeChips(notices, true, t)[1]).toEqual({
    enabled: false,
    label: "routines.notices.chipShort.ROUTINE_ALERT",
    type: "ROUTINE_ALERT",
  });
});

it("SHOULD name the family on the wide subtitle only", () => {
  expect(subtitleOf(notices, false, t)).toContain("subtitleFamily");
  expect(subtitleOf(notices, true, t)).toContain("subtitlePersonal");
  expect(
    subtitleOf(
      {
        ...notices,
        routine: { ...notices.routine, ownerType: OwnerType.USER },
      },
      false,
      t,
    ),
  ).toContain("subtitlePersonal");
});

it("SHOULD NOT list the weekly report as a chip of one routine (spec 183)", () => {
  const chips = toNoticeChips(
    {
      muted: false,
      quiet: null,
      routine: { id: "r", name: "n", ownerName: "o", ownerType: "FAMILY" },
      timeZone: "UTC",
      types: [
        { enabled: true, type: "ROUTINE_ALERT" },
        { enabled: false, type: "ROUTINE_REPORT" },
      ],
      upcoming: [],
    } as never,
    false,
    ((key: string) => key) as never,
  );

  expect(chips.map((chip) => chip.type)).toEqual(["ROUTINE_ALERT"]);
});
