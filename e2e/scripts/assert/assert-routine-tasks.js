// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, EXPECTED_COUNT (the active tasks) and ROUTINE_ID (or ROUTINE_NAME, the
// routine is then found by its name in the list the user reads, for a routine created through the app), plus the optional
// INCLUDE and EXCLUDE (comma separated task names, exact), WEIGHTS (comma separated, in the order of the active tasks by name;
// skipped when empty) and MIN_START_TODAY ("true": every task starts today on this machine). Throws a readable error on any
// mismatch (spec 184). Output: ASSERT_TASK_COUNT. Never logs the token.
function param(value) {
  return typeof value === "undefined" ? "" : String(value);
}
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var routineId = param(typeof ROUTINE_ID === "undefined" ? undefined : ROUTINE_ID);
if (routineId === "") {
  var list = http.get(E2E_API_URL + "/v1/routines", {
    headers: { Authorization: "Bearer " + TOKEN },
  });
  if (!list.ok) {
    throw new Error("E2E assert: routines failed with status " + list.status);
  }
  var match = json(list.body).items.filter(function (item) {
    return item.name === ROUTINE_NAME;
  });
  if (match.length !== 1) {
    throw new Error("E2E assert: expected one routine " + ROUTINE_NAME + " but got " + match.length);
  }
  routineId = match[0].id;
}
var response = http.get(E2E_API_URL + "/v1/routines/" + routineId, {
  headers: { Authorization: "Bearer " + TOKEN },
});
if (!response.ok) {
  throw new Error("E2E assert: routine failed with status " + response.status);
}
var tasks = json(response.body).tasks;
var names = tasks.map(function (task) {
  return task.name;
});
if (tasks.length !== Number(EXPECTED_COUNT)) {
  throw new Error(
    "E2E assert: expected " + EXPECTED_COUNT + " tasks but got " + tasks.length,
  );
}
var include = param(typeof INCLUDE === "undefined" ? undefined : INCLUDE);
if (include !== "") {
  include.split(",").forEach(function (name) {
    if (names.indexOf(name) < 0) {
      throw new Error("E2E assert: task " + name + " is missing");
    }
  });
}
var exclude = param(typeof EXCLUDE === "undefined" ? undefined : EXCLUDE);
if (exclude !== "") {
  exclude.split(",").forEach(function (name) {
    if (names.indexOf(name) >= 0) {
      throw new Error("E2E assert: task " + name + " should not exist");
    }
  });
}
var weights = param(typeof WEIGHTS === "undefined" ? undefined : WEIGHTS);
if (weights !== "") {
  var sorted = tasks.slice().sort(function (a, b) {
    return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;
  });
  var expected = weights.split(",");
  sorted.forEach(function (task, index) {
    if (String(task.weight) !== expected[index]) {
      throw new Error(
        "E2E assert: task " + task.name + " weight " + task.weight + " expected " + expected[index],
      );
    }
  });
}
if (
  param(typeof MIN_START_TODAY === "undefined" ? undefined : MIN_START_TODAY) ===
  "true"
) {
  var now = new Date();
  var today =
    now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  tasks.forEach(function (task) {
    if (task.startDate !== today) {
      throw new Error("E2E assert: task " + task.name + " starts on " + task.startDate);
    }
  });
}

output.ASSERT_TASK_COUNT = String(tasks.length);
