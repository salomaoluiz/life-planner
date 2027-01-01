// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, ROUTINE_ID and TASK_ID, plus EXPECT_STATUS ("ACTIVE", "ENDED" or "NONE" =
// no plan) and the optional EXPECT_VALUE (minor units). Spec 188: throws unless the plan of the task is what the flow expects.
// Output: NEXT_DATE (the next forecast of an active plan, "" otherwise). Never logs the token.
var response = http.get(E2E_API_URL + "/v1/routines/" + ROUTINE_ID, {
  headers: { Authorization: "Bearer " + TOKEN },
});
if (!response.ok) {
  throw new Error("E2E assert: routine failed with status " + response.status);
}
var task = json(response.body).tasks.filter(function (item) {
  return item.id === TASK_ID;
})[0];
if (!task) {
  throw new Error("E2E assert: task " + TASK_ID + " not found");
}
var plan = task.expensePlan;
if (EXPECT_STATUS === "NONE") {
  if (plan !== null && typeof plan !== "undefined") {
    throw new Error("E2E assert: the task has a plan, expected none");
  }
  output.NEXT_DATE = "";
} else {
  if (!plan || plan.status !== EXPECT_STATUS) {
    throw new Error(
      "E2E assert: plan status " +
        (plan ? plan.status : "none") +
        ", expected " +
        EXPECT_STATUS,
    );
  }
  if (
    typeof EXPECT_VALUE !== "undefined" &&
    EXPECT_VALUE !== "" &&
    String(plan.value) !== String(EXPECT_VALUE)
  ) {
    throw new Error(
      "E2E assert: plan value " + plan.value + ", expected " + EXPECT_VALUE,
    );
  }
  output.NEXT_DATE = plan.nextDate || "";
}
