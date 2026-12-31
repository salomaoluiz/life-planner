// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, TASK_ID, DUE_DATE ("YYYY-MM-DD") and EXPECT_MARK ("true" = the
// occurrence is marked DONE, "false" = it has no mark). Spec 186: reads the day (`GET /v1/routines/day?date=`) for the mark state
// of a stock task, so a flow knows whether a stock failure rolled the mark back. Output: MARK_STATE (the occurrence state).
// Never logs the token.
var response = http.get(E2E_API_URL + "/v1/routines/day?date=" + DUE_DATE, {
  headers: { Authorization: "Bearer " + TOKEN },
});
if (!response.ok) {
  throw new Error("E2E assert: day failed with status " + response.status);
}
var rows = json(response.body).items.filter(function (item) {
  return item.taskId === TASK_ID && item.dueDate === DUE_DATE;
});
if (rows.length !== 1) {
  throw new Error(
    "E2E assert: occurrence of " + TASK_ID + " not found on " + DUE_DATE,
  );
}
var marked = rows[0].mark !== null && rows[0].state === "DONE";
if (String(marked) !== EXPECT_MARK) {
  throw new Error(
    "E2E assert: occurrence state " +
      rows[0].state +
      ", expected marked " +
      EXPECT_MARK,
  );
}

output.MARK_STATE = rows[0].state;
