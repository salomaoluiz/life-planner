// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN and ROUTINE_ID, plus the caller-scoped params EXPECTED_TOTAL (cents, the
// "paid and past" total of the current month), EXPECTED_COUNT (the rows listed in the current month), EXPECT_TASK_ID with
// EXPECT_TASK_TOTAL (cents of that task in the last 12 months; the total 0 also accepts a task that is absent) and EXPECT_PLANNED
// (cents planned until the end of the month; 0 also accepts none). Spec 187: the Expenses tab is asserted through the stored rows
// (Maestro web cannot read what the screen only paints). Output: FIRST_ROW_ID (the id of the first listed row, "" when none).
// Never logs the token.
function param(value) {
  return typeof value === "undefined" ? "" : String(value);
}
var response = http.get(
  E2E_API_URL + "/v1/routines/" + ROUTINE_ID + "/expenses",
  { headers: { Authorization: "Bearer " + TOKEN } },
);
if (!response.ok) {
  throw new Error(
    "E2E assert: routine expenses failed with status " + response.status,
  );
}
var body = json(response.body);
var items = body.items || [];
var summary = body.summary || {};
var month = summary.month || {};
var last12 = summary.last12 || {};
var total = param(
  typeof EXPECTED_TOTAL === "undefined" ? undefined : EXPECTED_TOTAL,
);
if (total !== "" && String(month.total) !== total) {
  throw new Error(
    "E2E assert: month total " + month.total + ", expected " + total,
  );
}
var count = param(
  typeof EXPECTED_COUNT === "undefined" ? undefined : EXPECTED_COUNT,
);
if (count !== "" && String(items.length) !== count) {
  throw new Error(
    "E2E assert: " + items.length + " expense rows, expected " + count,
  );
}
var taskId = param(
  typeof EXPECT_TASK_ID === "undefined" ? undefined : EXPECT_TASK_ID,
);
if (taskId !== "") {
  var expected = param(
    typeof EXPECT_TASK_TOTAL === "undefined" ? undefined : EXPECT_TASK_TOTAL,
  );
  var entry = (last12.byTask || []).filter(function (row) {
    return row.taskId === taskId;
  })[0];
  var actual = typeof entry === "undefined" ? 0 : entry.total;
  if (expected !== "" && String(actual) !== expected) {
    throw new Error(
      "E2E assert: task " +
        taskId +
        " total " +
        actual +
        ", expected " +
        expected,
    );
  }
}
var planned = param(
  typeof EXPECT_PLANNED === "undefined" ? undefined : EXPECT_PLANNED,
);
if (planned !== "" && String(month.planned || 0) !== planned) {
  throw new Error(
    "E2E assert: planned " + (month.planned || 0) + ", expected " + planned,
  );
}

output.FIRST_ROW_ID = items.length > 0 ? items[0].id : "";
