// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN and TRANSACTION_ID, plus the caller-scoped params EXPECT_ROUTINE_ID (the
// routine the row must be linked to; empty or absent = linked to none) and EXPECT_TASK_ID (the task of the row; empty = none, only
// checked when EXPECT_ROUTINE_ID is set). Spec 187: also proves the transaction still exists (unlinking never deletes it). Never
// logs the token.
function param(value) {
  return typeof value === "undefined" ? "" : String(value);
}
var response = http.get(
  E2E_API_URL + "/v1/finance/transactions/" + TRANSACTION_ID,
  { headers: { Authorization: "Bearer " + TOKEN } },
);
if (!response.ok) {
  throw new Error(
    "E2E assert: transaction " +
      TRANSACTION_ID +
      " answered " +
      response.status,
  );
}
var body = json(response.body);
var item = body.item || body;
var routineId = param(
  typeof EXPECT_ROUTINE_ID === "undefined" ? undefined : EXPECT_ROUTINE_ID,
);
var actualRoutine = item.routineId || "";
if (actualRoutine !== routineId) {
  throw new Error(
    "E2E assert: transaction routine " +
      (actualRoutine || "none") +
      ", expected " +
      (routineId || "none"),
  );
}
if (routineId !== "") {
  var taskId = param(
    typeof EXPECT_TASK_ID === "undefined" ? undefined : EXPECT_TASK_ID,
  );
  var actualTask = item.routineTaskId || "";
  if (actualTask !== taskId) {
    throw new Error(
      "E2E assert: transaction task " +
        (actualTask || "none") +
        ", expected " +
        (taskId || "none"),
    );
  }
}
