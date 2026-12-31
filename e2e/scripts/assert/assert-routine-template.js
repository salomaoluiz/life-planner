// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, NAME and EXPECTED_TASKS, plus the optional OWNER_TYPE (USER or
// FAMILY). Spec 184: throws unless exactly one saved template has that name, that task count and that owner type;
// EXPECTED_TASKS "-1" means the template must be absent. Output: TEMPLATE_ID ("" when absent). Never logs the token.
var response = http.get(E2E_API_URL + "/v1/routines/templates?locale=en-US", {
  headers: { Authorization: "Bearer " + TOKEN },
});
if (!response.ok) {
  throw new Error("E2E assert: templates failed with status " + response.status);
}
var found = json(response.body).items.filter(function (item) {
  return item.name === NAME;
});
if (String(EXPECTED_TASKS) === "-1") {
  if (found.length !== 0) {
    throw new Error("E2E assert: template " + NAME + " should be absent");
  }
  output.TEMPLATE_ID = "";
} else {
  if (found.length !== 1) {
    throw new Error(
      "E2E assert: expected one template " + NAME + " but got " + found.length,
    );
  }
  if (found[0].taskCount !== Number(EXPECTED_TASKS)) {
    throw new Error(
      "E2E assert: template " + NAME + " has " + found[0].taskCount + " tasks, expected " + EXPECTED_TASKS,
    );
  }
  var ownerType = typeof OWNER_TYPE === "undefined" ? "" : String(OWNER_TYPE);
  if (ownerType !== "" && found[0].owner.type !== ownerType) {
    throw new Error(
      "E2E assert: template " + NAME + " owner " + found[0].owner.type + ", expected " + ownerType,
    );
  }
  output.TEMPLATE_ID = found[0].id;
}
