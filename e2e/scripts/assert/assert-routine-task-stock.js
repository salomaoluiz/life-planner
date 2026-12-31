// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, ROUTINE_ID and TASK_ID, plus the optional caller-scoped params
// EXPECTED_MODE (AUTO or ASK), EXPECTED_COUNT (the number of stock links), EXPECTED_ITEM_ID, EXPECTED_QUANTITY (3 decimals,
// "0.300", of that item) and EXPECTED_UNIT (of that item). Spec 186: the stock mode radio and the link rows of the task form are
// asserted through the stored task (Maestro web cannot read `checked`). Output: TASK_STOCK_MODE, TASK_STOCK_COUNT. Never logs the
// token.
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
var links = task.stockItems || [];
var mode = param(
  typeof EXPECTED_MODE === "undefined" ? undefined : EXPECTED_MODE,
);
if (mode !== "" && task.stockMode !== mode) {
  throw new Error(
    "E2E assert: stock mode " + task.stockMode + ", expected " + mode,
  );
}
var count = param(
  typeof EXPECTED_COUNT === "undefined" ? undefined : EXPECTED_COUNT,
);
if (count !== "" && String(links.length) !== count) {
  throw new Error(
    "E2E assert: " + links.length + " stock links, expected " + count,
  );
}
var itemId = param(
  typeof EXPECTED_ITEM_ID === "undefined" ? undefined : EXPECTED_ITEM_ID,
);
if (itemId !== "") {
  var link = links.filter(function (entry) {
    return entry.itemId === itemId;
  })[0];
  if (typeof link === "undefined") {
    throw new Error(
      "E2E assert: item " + itemId + " is not linked to the task",
    );
  }
  var quantity = param(
    typeof EXPECTED_QUANTITY === "undefined" ? undefined : EXPECTED_QUANTITY,
  );
  if (quantity !== "" && Number(link.quantity).toFixed(3) !== quantity) {
    throw new Error(
      "E2E assert: link quantity " + link.quantity + ", expected " + quantity,
    );
  }
  var unit = param(
    typeof EXPECTED_UNIT === "undefined" ? undefined : EXPECTED_UNIT,
  );
  if (unit !== "" && link.unit !== unit) {
    throw new Error(
      "E2E assert: link unit " + link.unit + ", expected " + unit,
    );
  }
}

output.TASK_STOCK_MODE = task.stockMode;
output.TASK_STOCK_COUNT = String(links.length);
