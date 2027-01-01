// Maestro runScript (GraalJS). Marks one occurrence of a routine task done through the API (spec 174).
// Reads E2E_API_URL, TOKEN, TASK_ID and DUE_DATE ("YYYY-MM-DD") from env. The mark is done by the token's user.
// Spec 182: the optional caller-scoped STATUS (DONE by default, or SKIPPED) so older flows are unchanged.
// Never logs the token.
var status = typeof STATUS === "undefined" || STATUS === "" ? "DONE" : STATUS;
var response = http.put(
  E2E_API_URL + "/v1/routines/tasks/" + TASK_ID + "/marks/" + DUE_DATE,
  {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({ status: status }),
  },
);
if (!response.ok) {
  throw new Error(
    "E2E setup: routine mark failed with status " + response.status,
  );
}
// Spec 188: a DONE mark of a task with an expense plan made an unpaid row; its id is EXPENSE_ROW_ID ("" when none).
var marked = json(response.body);
output.EXPENSE_ROW_ID = marked.expense ? marked.expense.rowId : "";
