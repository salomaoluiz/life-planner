// Maestro runScript (GraalJS). Sets the expense plan of a routine task through the API (spec 188). Reads E2E_API_URL, TOKEN,
// TASK_ID, CATEGORY_ID and ACCOUNT_ID from env, plus the optional caller-scoped VALUE_CENTS (35000 by default) and DESCRIPTION
// (the API defaults it to the task name). The task must repeat every N days, weeks, months or years. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
var plan = {
  accountId: ACCOUNT_ID,
  categoryId: CATEGORY_ID,
  value: Number(
    param(
      typeof VALUE_CENTS === "undefined" ? undefined : VALUE_CENTS,
      "35000",
    ),
  ),
};
var description = param(
  typeof DESCRIPTION === "undefined" ? undefined : DESCRIPTION,
  "",
);
if (description !== "") {
  plan.description = description;
}
var response = http.request(E2E_API_URL + "/v1/routines/tasks/" + TASK_ID, {
  method: "PATCH",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify({ expensePlan: plan }),
});
if (!response.ok) {
  throw new Error(
    "E2E setup: expense plan failed with status " + response.status,
  );
}
