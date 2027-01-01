// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, ROUTINE_ID, TASK_ID and EXPECTED_NOTE, plus the optional
// EXPECT_NEXT_AFTER_TODAY ("true": the task view's `nextDueDate` must be after today on this machine, a string compare of
// YYYY-MM-DD). Spec 185: throws unless a mark of the current or the previous month of the task history carries the note EXPECTED_NOTE. Period
// maths stays in unit tests: only the order of the dates is asserted. Never logs the token.
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var now = new Date();
var today =
  now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
// The history is scoped to one month (`?month=YYYY-MM`, default the current one): the mark of a task due some days ago sits in
// the previous month on the first days of a month, so both months are read.
var previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
var months = [
  today.substring(0, 7),
  previousMonth.getFullYear() + "-" + pad(previousMonth.getMonth() + 1),
];
var notes = [];
months.forEach(function (month) {
  var history = http.get(
    E2E_API_URL + "/v1/routines/tasks/" + TASK_ID + "/history?month=" + month,
    { headers: { Authorization: "Bearer " + TOKEN } },
  );
  if (!history.ok) {
    throw new Error("E2E assert: history failed with status " + history.status);
  }
  notes = notes.concat(
    json(history.body).days.filter(function (day) {
      return day.mark !== null && day.mark.note === EXPECTED_NOTE;
    }),
  );
});
// Output: MARK_DUE (the due date of the marked day) and MARK_PREV ("true" when it is in the month before this machine's one,
// so the history needs one tap on the previous month).
if (notes.length !== 1) {
  throw new Error(
    "E2E assert: expected one mark with the note " + EXPECTED_NOTE + " but got " + notes.length,
  );
}
output.MARK_DUE = notes[0].date;
output.MARK_PREV =
  notes[0].date.substring(0, 7) < today.substring(0, 7) ? "true" : "false";
if (
  typeof EXPECT_NEXT_AFTER_TODAY !== "undefined" &&
  String(EXPECT_NEXT_AFTER_TODAY) === "true"
) {
  var routine = http.get(E2E_API_URL + "/v1/routines/" + ROUTINE_ID, {
    headers: { Authorization: "Bearer " + TOKEN },
  });
  if (!routine.ok) {
    throw new Error("E2E assert: routine failed with status " + routine.status);
  }
  var task = json(routine.body).tasks.filter(function (item) {
    return item.id === TASK_ID;
  })[0];
  if (!task || !task.nextDueDate || task.nextDueDate <= today) {
    throw new Error(
      "E2E assert: next date " + (task ? task.nextDueDate : "none") + " is not after " + today,
    );
  }
}
