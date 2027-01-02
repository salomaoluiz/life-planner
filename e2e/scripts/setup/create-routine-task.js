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
// Spec 185: ROOM_ID (a room of the routine's owner), SCHEDULE_MODE (FROM_LAST_DONE counts from the last time done: the
// frequency is then INTERVAL x UNIT (DAY, WEEK, MONTH or YEAR, MONTH by default) every INTERVAL (3 by default), the body has
// no startDate and the server picks it), LAST_DONE_OFFSET (whole days back from today, becomes `lastDoneBefore`, only with
// SCHEDULE_MODE=FROM_LAST_DONE) and MAINTENANCE ("true" or "false" sets the flag, absent = automatic). Without them the body
// is the one of the older flows. Output: also NEXT_DUE_DATE (the open date of a FROM_LAST_DONE task, "" otherwise).
// Spec 186: STOCK_ITEMS (`itemId:quantity` pairs, comma separated, the quantity in the unit of the item, becomes `stockItems` with a 3-place decimal
// string) and STOCK_MODE (AUTO, the default, or ASK, sent only with STOCK_ITEMS); without them the body is the one of the older flows.
// Spec 191: GOAL_AMOUNT (a number) with GOAL_UNIT (GLASSES, ML, PAGES, MINUTES, HOURS, KM, STEPS, TIMES or CUSTOM), optional GOAL_STEP and GOAL_LABEL (the
// name of a CUSTOM unit) add the daily quantity goal (`goal`) to the body; without them the body is the one of the older flows.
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
var roomId = param(typeof ROOM_ID === "undefined" ? undefined : ROOM_ID, "");
var scheduleMode = param(
  typeof SCHEDULE_MODE === "undefined" ? undefined : SCHEDULE_MODE,
  "",
);
var lastDoneOffset = param(
  typeof LAST_DONE_OFFSET === "undefined" ? undefined : LAST_DONE_OFFSET,
  "",
);
var maintenance = param(
  typeof MAINTENANCE === "undefined" ? undefined : MAINTENANCE,
  "",
);
var floating = scheduleMode === "FROM_LAST_DONE";
if (lastDoneOffset !== "" && !floating) {
  throw new Error(
    "E2E setup: LAST_DONE_OFFSET needs SCHEDULE_MODE=FROM_LAST_DONE",
  );
}
if (floating) {
  frequency = {
    interval: Number(
      param(typeof INTERVAL === "undefined" ? undefined : INTERVAL, "3"),
    ),
    kind: "INTERVAL",
    unit: param(typeof UNIT === "undefined" ? undefined : UNIT, "MONTH"),
  };
}
var startDate = format(shifted(offset));
var body = {
  assigneeIds: assignees === "" ? [] : assignees.split(","),
  frequency: frequency,
  name: NAME,
  startDate: startDate,
  time: time === "" ? { kind: "ANY" } : { kind: "EXACT", time: time },
};
if (floating) {
  delete body.startDate;
  body.scheduleMode = scheduleMode;
  startDate = format(shifted(0));
  if (lastDoneOffset !== "") {
    body.lastDoneBefore = format(shifted(-Number(lastDoneOffset)));
  }
}
if (roomId !== "") {
  body.roomId = roomId;
}
if (maintenance !== "") {
  body.maintenance = maintenance === "true";
}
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
var stockItems = param(
  typeof STOCK_ITEMS === "undefined" ? undefined : STOCK_ITEMS,
  "",
);
if (stockItems !== "") {
  body.stockMode = param(
    typeof STOCK_MODE === "undefined" ? undefined : STOCK_MODE,
    "AUTO",
  );
  body.stockItems = stockItems.split(",").map(function (pair) {
    var parts = pair.split(":");

    return { itemId: parts[0], quantity: Number(parts[1]).toFixed(3) };
  });
}
var goalAmount = param(
  typeof GOAL_AMOUNT === "undefined" ? undefined : GOAL_AMOUNT,
  "",
);
if (goalAmount !== "") {
  body.goal = {
    amount: Number(goalAmount),
    unit: param(
      typeof GOAL_UNIT === "undefined" ? undefined : GOAL_UNIT,
      "GLASSES",
    ),
  };
  var goalStep = param(
    typeof GOAL_STEP === "undefined" ? undefined : GOAL_STEP,
    "",
  );
  var goalLabel = param(
    typeof GOAL_LABEL === "undefined" ? undefined : GOAL_LABEL,
    "",
  );
  if (goalStep !== "") {
    body.goal.step = Number(goalStep);
  }
  if (goalLabel !== "") {
    body.goal.unitLabel = goalLabel;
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
output.NEXT_DUE_DATE = json(response.body).item.nextDueDate || "";
