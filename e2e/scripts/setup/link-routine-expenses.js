// Maestro runScript (GraalJS). Links finance rows to a routine through the API (spec 187).
// Reads E2E_API_URL, TOKEN, ROUTINE_ID and GROUP_ID (a transaction id, or a recurrence id with GROUP_TYPE=RECURRENCE) from env, plus
// the optional caller-scoped params GROUP_TYPE (SINGLE, the default, INSTALLMENT_PLAN, RECURRENCE or SPLIT) and TASK_ID (absent =
// the routine only). Output: LINKED (the number of rows linked). Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
var body = {
  items: [
    {
      groupId: GROUP_ID,
      groupType: param(
        typeof GROUP_TYPE === "undefined" ? undefined : GROUP_TYPE,
        "SINGLE",
      ),
    },
  ],
};
var taskId = param(typeof TASK_ID === "undefined" ? undefined : TASK_ID, "");
if (taskId !== "") {
  body.taskId = taskId;
}
var response = http.post(
  E2E_API_URL + "/v1/routines/" + ROUTINE_ID + "/expense-links",
  {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify(body),
  },
);
if (!response.ok) {
  throw new Error(
    "E2E setup: expense link failed with status " + response.status,
  );
}

output.LINKED = String(json(response.body).linked);
