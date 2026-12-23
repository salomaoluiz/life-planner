import routineTestIds from "./testIds";

function collect(value: unknown, found: string[] = []): string[] {
  if (typeof value === "string") {
    found.push(value);
  } else if (typeof value === "function") {
    found.push(value("sample" as never));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collect(item, found));
  }

  return found;
}

it("SHOULD NOT repeat a test id", () => {
  const ids = collect(routineTestIds);

  expect(new Set(ids).size).toBe(ids.length);
});

it("SHOULD keep the module ids under routines.<screen>.<element>", () => {
  const ids = collect({ ...routineTestIds, nav: undefined });

  ids.forEach((id) => expect(id).toMatch(/^routines\.[a-zA-Z]+\./));
});

it("SHOULD build the parametrized ids", () => {
  expect(routineTestIds.form.swatch("#4F5BD5")).toBe(
    "routines.form.swatches-swatch-#4F5BD5",
  );
  expect(routineTestIds.task.weekday(3)).toBe("routines.task.weekday.3");
});

it("SHOULD build the Today ids of a row (spec 174)", () => {
  expect(routineTestIds.today.row("t-1", "2026-12-21")).toBe(
    "routines.today.row.t-1.2026-12-21",
  );
  expect(routineTestIds.today.doNow("t-1", "2026-12-22")).toBe(
    "routines.today.next-do-now.t-1.2026-12-22",
  );
  expect(routineTestIds.markBy.option("u-2")).toBe(
    "routines.markBy.option.u-2",
  );
  expect(routineTestIds.skip.chip("NO_TIME")).toBe(
    "routines.skip.chip.NO_TIME",
  );
});

it("SHOULD build the spec 175 rotation ids", () => {
  const { detail, taskForm, today } = routineTestIds;

  expect(taskForm.assignModeOption("ROTATION")).toBe(
    "routines.taskForm.assignMode.ROTATION",
  );
  expect(taskForm.rotation.unit("WEEK")).toBe(
    "routines.taskForm.rotation.unit.WEEK",
  );
  expect(taskForm.rotation.memberUp("u1")).toBe(
    "routines.taskForm.rotation.member.u1.up",
  );
  expect(taskForm.rotation.memberDown("u1")).toBe(
    "routines.taskForm.rotation.member.u1.down",
  );
  expect(taskForm.rotation.memberRemove("u1")).toBe(
    "routines.taskForm.rotation.member.u1.remove",
  );
  expect(taskForm.rotation.add("u1")).toBe("routines.taskForm.rotation.add.u1");
  expect(taskForm.rotation.nextRow(0)).toBe(
    "routines.taskForm.rotation.nextRow.0",
  );
  expect(detail.turn("t1")).toBe("routines.detail.task.t1.turn");
  expect(today.turn("t1", "2026-12-21")).toBe(
    "routines.today.row.t1.2026-12-21.turn",
  );
});

it("SHOULD build the spec 176 ids", () => {
  expect(routineTestIds.balance.suggestionApply("t-1")).toBe(
    "routines.balance.suggestion.t-1.apply",
  );
  expect(routineTestIds.balance.member("u-1")).toBe(
    "routines.balance.member.u-1",
  );
  expect(routineTestIds.taskForm.weightOption(4)).toBe(
    "routines.taskForm.weight.4",
  );
  expect(routineTestIds.detail.weight("t-1")).toBe(
    "routines.detail.task.t-1.weight",
  );
  expect(routineTestIds.balance.week.prev).toBe("routines.balance.week.prev");
});
