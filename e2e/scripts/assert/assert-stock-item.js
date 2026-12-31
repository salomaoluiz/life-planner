// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN and ITEM_ID, plus the optional caller-scoped params EXPECTED_QUANTITY
// (the stock quantity compared with 3 decimals, "1.000") and EXPECT_ROUTINE_MOVEMENTS (the count of ROUTINE movements in the
// first page of the history, "0" = none). Spec 186: the stock a routine mark took out is asserted through the API, not the
// screen. Output: STOCK_QUANTITY (3 decimals), LOT_QUANTITY (the sum of the lots, 3 decimals), ROUTINE_MOVEMENT_ID (the first
// ROUTINE movement, "" when none), ROUTINE_MOVEMENTS (the count). Never logs the token.
function param(value) {
  return typeof value === "undefined" ? "" : String(value);
}
var headers = { Authorization: "Bearer " + TOKEN };
var itemResponse = http.get(E2E_API_URL + "/v1/stock/items/" + ITEM_ID, {
  headers: headers,
});
if (!itemResponse.ok) {
  throw new Error(
    "E2E assert: stock item failed with status " + itemResponse.status,
  );
}
var detail = json(itemResponse.body);
var item = typeof detail.item === "undefined" ? detail : detail.item;
var lots = detail.lots || item.lots || [];
var lotTotal = lots.reduce(function (sum, lot) {
  return sum + Number(lot.quantity);
}, 0);
var movementsResponse = http.get(
  E2E_API_URL + "/v1/stock/items/" + ITEM_ID + "/movements",
  { headers: headers },
);
if (!movementsResponse.ok) {
  throw new Error(
    "E2E assert: stock movements failed with status " +
      movementsResponse.status,
  );
}
var routineMovements = json(movementsResponse.body).items.filter(
  function (movement) {
    return movement.reason === "ROUTINE";
  },
);
var quantity = Number(item.quantity).toFixed(3);
var expected = param(
  typeof EXPECTED_QUANTITY === "undefined" ? undefined : EXPECTED_QUANTITY,
);
if (expected !== "" && quantity !== expected) {
  throw new Error(
    "E2E assert: stock quantity " + quantity + ", expected " + expected,
  );
}
var expectedMovements = param(
  typeof EXPECT_ROUTINE_MOVEMENTS === "undefined"
    ? undefined
    : EXPECT_ROUTINE_MOVEMENTS,
);
if (
  expectedMovements !== "" &&
  String(routineMovements.length) !== expectedMovements
) {
  throw new Error(
    "E2E assert: " +
      routineMovements.length +
      " routine movements, expected " +
      expectedMovements,
  );
}

output.STOCK_QUANTITY = quantity;
output.LOT_QUANTITY = lotTotal.toFixed(3);
output.ROUTINE_MOVEMENT_ID =
  routineMovements.length === 0 ? "" : routineMovements[0].id;
output.ROUTINE_MOVEMENTS = String(routineMovements.length);
