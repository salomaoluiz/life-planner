// Maestro runScript (GraalJS). Creates a routine task through the API (spec 173).
// Reads E2E_API_URL, TOKEN, ROUTINE_ID and NAME from env, plus the optional caller-scoped params KIND (DAILY = every
// day, the default, WEEKDAYS = Mon/Wed/Fri, TIMES = 2 times a week), TIME ("HH:MM", undefined = any time) and
// ASSIGNEES (comma separated user ids, undefined = none). Output: TASK_ID. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var today = new Date();
var kind = param(typeof KIND === "undefined" ? undefined : KIND, "DAILY");
var time = param(typeof TIME === "undefined" ? undefined : TIME, "");
var assignees = param(typeof ASSIGNEES === "undefined" ? undefined : ASSIGNEES, "");
var frequency = { interval: 1, kind: "INTERVAL", unit: "DAY" };
if (kind === "WEEKDAYS") {
  frequency = {
    interval: 1,
    kind: "INTERVAL",
    unit: "WEEK",
    weekdays: [1, 3, 5],
  };
} else if (kind === "TIMES") {
  frequency = { kind: "TIMES_PER_WEEK", timesPerWeek: 2 };
}
var body = {
  assigneeIds: assignees === "" ? [] : assignees.split(","),
  frequency: frequency,
  name: NAME,
  startDate:
    today.getFullYear() +
    "-" +
    pad(today.getMonth() + 1) +
    "-" +
    pad(today.getDate()),
  time: time === "" ? { kind: "ANY" } : { kind: "EXACT", time: time },
};
var response = http.post(E2E_API_URL + "/v1/routines/" + ROUTINE_ID + "/tasks", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify(body),
});
if (!response.ok) {
  throw new Error(
    "E2E setup: routine task failed with status " + response.status,
  );
}

output.TASK_ID = json(response.body).item.id;
