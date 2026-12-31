// Maestro runScript (GraalJS). Edits a routine task through the API (spec 182: a frequency change sets the schedule change
// date, an archive freezes the history). Reads E2E_API_URL, TOKEN and TASK_ID from env, plus the optional caller-scoped
// params FREQUENCY (WEEKDAYS = Mon/Wed/Fri) and ARCHIVED ("true" archives the task). The PATCH always carries a body.
// Never logs the token.
function param(value) {
  return typeof value !== "undefined" && value !== "" ? value : "";
}
var frequency = param(typeof FREQUENCY === "undefined" ? undefined : FREQUENCY);
var archived = param(typeof ARCHIVED === "undefined" ? undefined : ARCHIVED);
var body = {};
if (frequency === "WEEKDAYS") {
  body.frequency = {
    interval: 1,
    kind: "INTERVAL",
    unit: "WEEK",
    weekdays: [1, 3, 5],
  };
}
if (archived === "true") {
  body.archived = true;
}
var response = http.request(E2E_API_URL + "/v1/routines/tasks/" + TASK_ID, {
  method: "PATCH",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify(body),
});
if (!response.ok) {
  throw new Error(
    "E2E setup: routine task update failed with status " + response.status,
  );
}
