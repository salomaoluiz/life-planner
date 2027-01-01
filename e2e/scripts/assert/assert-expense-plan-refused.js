// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, TASK_ID, CATEGORY_ID and ACCOUNT_ID. Spec 188: sends a plan for the task
// and throws unless the API refuses it with `422 EXPENSE_PLAN_NOT_ALLOWED` (a one-time task cannot carry a plan). Never logs the token.
var response = http.request(E2E_API_URL + "/v1/routines/tasks/" + TASK_ID, {
  method: "PATCH",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify({
    expensePlan: {
      accountId: ACCOUNT_ID,
      categoryId: CATEGORY_ID,
      value: 35000,
    },
  }),
});
if (response.status !== 422) {
  throw new Error(
    "E2E assert: expected 422 for the plan of a one-time task, got " +
      response.status,
  );
}
if (json(response.body).code !== "EXPENSE_PLAN_NOT_ALLOWED") {
  throw new Error("E2E assert: expected EXPENSE_PLAN_NOT_ALLOWED");
}
