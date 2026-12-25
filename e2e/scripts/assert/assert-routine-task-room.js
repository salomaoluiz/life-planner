// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, ROUTINE_ID and TASK_ID, plus the optional caller-scoped params
// EXPECTED_ROOM_ID (a room id, "NONE" = the task has no room, absent = not checked), EXPECTED_MODE (CALENDAR or
// FROM_LAST_DONE) and EXPECTED_MAINTENANCE ("true" or "false", the effective value). Spec 185: the switches and the room chip
// of the task form are asserted through the stored task (Maestro web cannot read `checked`). Output: TASK_ROOM_ID, TASK_MODE,
// TASK_MAINTENANCE. Never logs the token.
function param(value) {
  return typeof value === "undefined" ? "" : String(value);
}
var response = http.get(E2E_API_URL + "/v1/routines/" + ROUTINE_ID, {
  headers: { Authorization: "Bearer " + TOKEN },
});
if (!response.ok) {
  throw new Error("E2E assert: routine failed with status " + response.status);
}
var tasks = json(response.body).tasks.filter(function (item) {
  return item.id === TASK_ID;
});
if (tasks.length !== 1) {
  throw new Error("E2E assert: task " + TASK_ID + " not found in the routine");
}
var task = tasks[0];
var room = param(typeof EXPECTED_ROOM_ID === "undefined" ? undefined : EXPECTED_ROOM_ID);
if (room === "NONE" && task.roomId !== null) {
  throw new Error("E2E assert: task has room " + task.roomId + ", expected none");
}
if (room !== "" && room !== "NONE" && task.roomId !== room) {
  throw new Error("E2E assert: task room " + task.roomId + ", expected " + room);
}
var mode = param(typeof EXPECTED_MODE === "undefined" ? undefined : EXPECTED_MODE);
if (mode !== "" && task.scheduleMode !== mode) {
  throw new Error("E2E assert: task mode " + task.scheduleMode + ", expected " + mode);
}
var maintenance = param(
  typeof EXPECTED_MAINTENANCE === "undefined" ? undefined : EXPECTED_MAINTENANCE,
);
if (maintenance !== "" && String(task.maintenance.value) !== maintenance) {
  throw new Error(
    "E2E assert: task maintenance " + task.maintenance.value + ", expected " + maintenance,
  );
}

output.TASK_ROOM_ID = task.roomId === null ? "" : task.roomId;
output.TASK_MODE = task.scheduleMode;
output.TASK_MAINTENANCE = String(task.maintenance.value);
