// Maestro runScript (GraalJS). Creates a routine task through the API (spec 173, dates in spec 174).
// Reads E2E_API_URL, TOKEN, ROUTINE_ID and NAME from env, plus the optional caller-scoped params KIND (DAILY = every
// day, the default, WEEKDAYS = Mon/Wed/Fri, TIMES = a number of times a week), WEEK_TIMES (1 to 6, 2 by default, for
// KIND=TIMES), TIME ("HH:MM", undefined = any time), ASSIGNEES (comma separated user ids, undefined = none) and
// START_OFFSET (whole days from today, may be negative, 0 by default). Spec 175: ROTATION_MEMBERS (comma separated user
// ids, the order is kept; when set the task rotates and has no assignees), ROTATION_UNIT (OCCURRENCE, the default, WEEK
// or MONTH) and ROTATION_START (a user id, the first member by default). Output: TASK_ID, START_DATE (the first day of
// the task), TODAY (the local date of this machine, YYYY-MM-DD), OTHER_DAY (a day of the same Monday-Sunday week as
// today that is not today: tomorrow, or yesterday on a Sunday) and OTHER_PREV ("true" when OTHER_DAY is before today).
// Spec 176: WEIGHT (1 to 5; when set the body carries `weight`, absent = the API default 2, so older flows are unchanged).
// Spec 177: KIND=ONCE (one occurrence, due on the START_OFFSET day).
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
var rotationMembers = param(
  typeof ROTATION_MEMBERS === "undefined" ? undefined : ROTATION_MEMBERS,
  "",
);
var rotationUnit = param(
  typeof ROTATION_UNIT === "undefined" ? undefined : ROTATION_UNIT,
  "OCCURRENCE",
);
var rotationStart = param(
  typeof ROTATION_START === "undefined" ? undefined : ROTATION_START,
  "",
);
var weight = param(typeof WEIGHT === "undefined" ? undefined : WEIGHT, "");
var frequency = { interval: 1, kind: "INTERVAL", unit: "DAY" };
if (kind === "WEEKDAYS") {
  frequency = {
    interval: 1,
    kind: "INTERVAL",
    unit: "WEEK",
    weekdays: [1, 3, 5],
  };
} else if (kind === "ONCE") {
  frequency = { kind: "ONCE" };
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
if (weight !== "") {
  body.weight = Number(weight);
}
if (rotationMembers !== "") {
  body.assigneeIds = [];
  body.rotation = {
    memberIds: rotationMembers.split(","),
    unit: rotationUnit,
  };
  if (rotationStart !== "") {
    body.rotation.startMemberId = rotationStart;
  }
}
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
