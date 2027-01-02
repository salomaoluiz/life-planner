// Maestro runScript (GraalJS). Logs a quantity on a goal day through the API as the token's user (spec 191).
// Reads E2E_API_URL, TOKEN, TASK_ID and AMOUNT from env, plus the optional DAY_OFFSET (whole days from today, may be
// negative, 0 by default). Output: ENTRY_DAY (YYYY-MM-DD of that day in the host clock). Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var now = new Date();
var day = new Date(
  now.getFullYear(),
  now.getMonth(),
  now.getDate() +
    Number(
      param(typeof DAY_OFFSET === "undefined" ? undefined : DAY_OFFSET, "0"),
    ),
  12,
);
var dueDate =
  day.getFullYear() + "-" + pad(day.getMonth() + 1) + "-" + pad(day.getDate());
var response = http.post(
  E2E_API_URL +
    "/v1/routines/tasks/" +
    TASK_ID +
    "/goal-days/" +
    dueDate +
    "/entries",
  {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({ amount: Number(AMOUNT) }),
  },
);
if (!response.ok) {
  throw new Error(
    "E2E setup: goal entry failed with status " + response.status,
  );
}
output.ENTRY_DAY = dueDate;
