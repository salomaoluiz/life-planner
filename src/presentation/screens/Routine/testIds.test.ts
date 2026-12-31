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

it("SHOULD build the spec 179 overdue ids", () => {
  const { detail, nav, overdue, skipAll, today, week } = routineTestIds;

  expect(overdue.item("t-1", "2026-12-20")).toBe(
    "routines.overdue.item.t-1.2026-12-20",
  );
  expect(overdue.itemDoNow("t-1", "2026-12-20")).toBe(
    "routines.overdue.item.t-1.2026-12-20.doNow",
  );
  expect(overdue.missedSkipAll("t-1")).toBe(
    "routines.overdue.missed.t-1.skipAll",
  );
  expect(overdue.alert("t-1", "u-1")).toBe("routines.overdue.alert.t-1.u-1");
  expect(overdue.chip("all")).toBe("routines.overdue.chip.all");
  expect(skipAll.date("2026-12-20")).toBe("routines.skipAll.date.2026-12-20");
  expect(skipAll.reasonChip("TRAVELING")).toBe(
    "routines.skipAll.reason.TRAVELING",
  );
  expect(today.previousSeeAll).toBe("routines.today.previous.seeAll");
  expect(nav.menuTodayBadge).toBe("routines.menu.today.badge");
  expect(week.alert("u-1")).toBe("routines.week.alert.u-1");
  expect(detail.alert("t-1")).toBe("routines.detail.task.t-1.alert");
});

it("SHOULD build the history ids (spec 182)", () => {
  expect(routineTestIds.history.day("2026-12-21")).toBe(
    "routines.history.day.2026-12-21",
  );
  expect(routineTestIds.history.period("90D")).toBe(
    "routines.history.period.90D",
  );
  expect(routineTestIds.history.doer("u-1")).toBe("routines.history.doer.u-1");
  expect(routineTestIds.detail.taskMenuHistory("t-1")).toBe(
    "routines.detail.task.t-1.menu.history",
  );
  expect(routineTestIds.detail.archivedHistory("t-1")).toBe(
    "routines.detail.archived.t-1.history",
  );
  expect(routineTestIds.occurrenceMenu.history).toBe(
    "routines.occurrenceMenu.history",
  );
});

it("SHOULD build the summary and person report ids (spec 183)", () => {
  const { nav, personReport, summary } = routineTestIds;

  expect(nav.railItemSummary).toBe("navigation-rail-routines-summary");
  expect(summary.screen).toBe("routines.summary.screen");
  expect(summary.kind("MONTH")).toBe("routines.summary.kind.MONTH");
  expect(summary.owner("PERSONAL")).toBe("routines.summary.owner.PERSONAL");
  expect(summary.person("u-1")).toBe("routines.summary.person.u-1");
  expect(summary.personCoveredBy("u-1")).toBe(
    "routines.summary.person.u-1.coveredBy",
  );
  expect(summary.routine("r-1")).toBe("routines.summary.routine.r-1");
  expect(personReport.filter("MISSED")).toBe(
    "routines.personReport.filter.MISSED",
  );
  expect(personReport.item("t-1", "2026-12-21")).toBe(
    "routines.personReport.item.t-1.2026-12-21",
  );
  expect(personReport.close).toBe("routines.personReport.modal-close");
});

it("SHOULD build the template ids (spec 184)", () => {
  expect(routineTestIds.templates.use("PET_DOG")).toBe(
    "routines.templates.use.PET_DOG",
  );
  expect(routineTestIds.review.taskWeight(0)).toBe(
    "routines.review.task.0-weight",
  );
  expect(routineTestIds.review.ownerChip("f-1")).toBe(
    "routines.review.owner.f-1",
  );
  expect(routineTestIds.list.emptyGroup("PET")).toBe(
    "routines.list.emptyGroup.PET",
  );
});

it("SHOULD build the room and maintenance ids (spec 185)", () => {
  const {
    detail,
    history,
    maintenance,
    markDone,
    nav,
    rooms,
    taskForm,
    taskRow,
    today,
  } = routineTestIds;

  expect(maintenance.row("t-1")).toBe("routines.maintenance.row.t-1");
  expect(maintenance.markDone("t-1")).toBe("routines.maintenance.markDone.t-1");
  expect(maintenance.menuSkip("t-1")).toBe("routines.maintenance.menuSkip.t-1");
  expect(maintenance.roomChip("NONE")).toBe(
    "routines.maintenance.roomChip.NONE",
  );
  expect(maintenance.section("overdue")).toBe(
    "routines.maintenance.section.overdue",
  );
  expect(maintenance.count("later")).toBe("routines.maintenance.count.later");
  expect(maintenance.last("t-1")).toBe("routines.maintenance.last.t-1");
  expect(maintenance.next("t-1")).toBe("routines.maintenance.next.t-1");
  expect(rooms.row("room-1")).toBe("routines.rooms.row.room-1");
  expect(rooms.moveUp("room-1")).toBe("routines.rooms.move.room-1.up");
  expect(rooms.swatch("#C2410C")).toBe("routines.rooms.color.#C2410C");
  expect(rooms.deleteConfirmConfirm).toBe(
    "routines.rooms.deleteConfirm-confirm",
  );
  expect(markDone.note).toBe("routines.markDone.note");
  expect(taskForm.roomOption("NONE")).toBe("routines.taskForm.room.NONE");
  expect(today.group("room-1")).toBe("routines.today.group.room-1");
  expect(today.groupCount("NONE")).toBe("routines.today.groupCount.NONE");
  expect(detail.roomFilterChip("ALL")).toBe("routines.detail.roomFilter.ALL");
  expect(taskRow.room("t-1")).toBe("routines.taskRow.room.t-1");
  expect(history.note("2026-12-21")).toBe("routines.history.note.2026-12-21");
  expect(history.late("2026-12-21")).toBe("routines.history.late.2026-12-21");
  expect(nav.railItemMaintenance).toBe("navigation-rail-routines-maintenance");
});

it("SHOULD build the stock ids of spec 186", () => {
  const { detail, markSheet, moveToFamily, overdue, taskForm, today, week } =
    routineTestIds;

  expect(taskForm.stock.row("i-1")).toBe("routines.taskForm.stock.row.i-1");
  expect(taskForm.stock.quantity("i-1")).toBe(
    "routines.taskForm.stock.quantity.i-1",
  );
  expect(taskForm.stock.pickerItem("i-1")).toBe(
    "routines.taskForm.stock.pickerItem.i-1",
  );
  expect(taskForm.stockMode("ASK")).toBe("routines.taskForm.stockMode.ASK");
  expect(today.stockChip("t-1", "i-1")).toBe(
    "routines.today.stockChip.t-1.i-1",
  );
  expect(today.stockBadge("t-1", "i-1")).toBe(
    "routines.today.stockBadge.t-1.i-1",
  );
  expect(today.stockMode("t-1")).toBe("routines.today.stockMode.t-1");
  expect(week.stockChip("t-1", "i-1")).toBe("routines.week.stockChip.t-1.i-1");
  expect(overdue.stockMode("t-1")).toBe("routines.overdue.stockMode.t-1");
  expect(detail.stockBadge("t-1", "i-1")).toBe(
    "routines.detail.stockBadge.t-1.i-1",
  );
  expect(markSheet.stock.skip("i-1")).toBe("routines.markSheet.stock.i-1.skip");
  expect(markSheet.stock.quantity("i-1")).toBe(
    "routines.markSheet.stock.i-1.quantity",
  );
  expect(moveToFamily.stockCleared("t-1")).toBe(
    "routines.moveToFamily.stockCleared.t-1",
  );
});

it("SHOULD build the spec 187 linked expenses ids", () => {
  const { detail, expenses, linkExpenses } = routineTestIds;

  expect(detail.tab.expenses).toBe("routines.detail.tab.expenses");
  expect(expenses.row("r-1")).toBe("routines.expenses.row.r-1");
  expect(expenses.rowUnlink("r-1")).toBe("routines.expenses.row.r-1.unlink");
  expect(expenses.rowMenu("r-1")).toBe("routines.expenses.row.r-1.menu");
  expect(expenses.monthOption("2026-12")).toBe(
    "routines.expenses.monthOption.2026-12",
  );
  expect(expenses.scope.option("THIS_AND_NEXT")).toBe(
    "routines.expenses.scope.THIS_AND_NEXT",
  );
  expect(expenses.total.monthValue).toBe("routines.expenses.total.month.value");
  expect(linkExpenses.candidate("g-1")).toBe(
    "routines.linkExpenses.candidate.g-1",
  );
  expect(linkExpenses.candidateLinked("g-1")).toBe(
    "routines.linkExpenses.candidate.g-1.linked",
  );
});

it("SHOULD build the link modal ids of a refused group (spec 187)", () => {
  expect(routineTestIds.linkExpenses.refused("g-1")).toBe(
    "routines.linkExpenses.refused.g-1",
  );
  expect(routineTestIds.linkExpenses.submitError).toBe(
    "routines.linkExpenses.submit-error",
  );
});
