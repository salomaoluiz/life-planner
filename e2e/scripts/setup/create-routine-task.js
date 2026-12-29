// Maestro runScript (GraalJS). Creates a routine task through the API (spec 173, dates in spec 174).
// Reads E2E_API_URL, TOKEN, ROUTINE_ID and NAME from env, plus the optional caller-scoped params KIND (DAILY = every
// day, the default, WEEKDAYS = Mon/Wed/Fri, TIMES = a number of times a week), WEEK_TIMES (1 to 6, 2 by default, for
// KIND=TIMES), TIME ("HH:MM", undefined = any time), ASSIGNEES (comma separated user ids, undefined = none) and
// START_OFFSET (whole days from today, may be negative, 0 by default). Output: TASK_ID, START_DATE (the first day of
// the task), TODAY (the local date of this machine, YYYY-MM-DD), OTHER_DAY (a day of the same Monday-Sunday week as
// today that is not today: tomorrow, or yesterday on a Sunday) and OTHER_PREV ("true" when OTHER_DAY is before today).
// Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
function format(date) {
  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate())
  );
}
function shifted(offset) {
  var now = new Date();

  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offset,
    12,
  );
}
var kind = param(typeof KIND === "undefined" ? undefined : KIND, "DAILY");
var time = param(typeof TIME === "undefined" ? undefined : TIME, "");
var assignees = param(
  typeof ASSIGNEES === "undefined" ? undefined : ASSIGNEES,
  "",
);
var weekTimes = Number(
  param(typeof WEEK_TIMES === "undefined" ? undefined : WEEK_TIMES, "2"),
);
var offset = Number(
  param(typeof START_OFFSET === "undefined" ? undefined : START_OFFSET, "0"),
);
var frequency = { interval: 1, kind: "INTERVAL", unit: "DAY" };
if (kind === "WEEKDAYS") {
  frequency = {
    interval: 1,
    kind: "INTERVAL",
    unit: "WEEK",
    weekdays: [1, 3, 5],
  };
} else if (kind === "TIMES") {
  frequency = { kind: "TIMES_PER_WEEK", timesPerWeek: weekTimes };
}
var startDate = format(shifted(offset));
var body = {
  assigneeIds: assignees === "" ? [] : assignees.split(","),
  frequency: frequency,
  name: NAME,
  startDate: startDate,
  time: time === "" ? { kind: "ANY" } : { kind: "EXACT", time: time },
};
var response = http.post(
  E2E_API_URL + "/v1/routines/" + ROUTINE_ID + "/tasks",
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
    "E2E setup: routine task failed with status " + response.status,
  );
}

var sunday = shifted(0).getDay() === 0;

output.TASK_ID = json(response.body).item.id;
output.START_DATE = startDate;
output.TODAY = format(shifted(0));
output.OTHER_DAY = format(shifted(sunday ? -1 : 1));
output.OTHER_PREV = sunday ? "true" : "false";
