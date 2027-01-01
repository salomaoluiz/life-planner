// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN and TRANSACTION_ID, plus EXPECT_PAID ("true" or "false"), the optional
// EXPECT_VALUE (minor units) and EXPECT_ROUTINE_ID. Spec 188: throws unless the row the DONE mark made is an expense with those
// values (a row made by the mark is always unpaid). Never logs the token.
var response = http.get(
  E2E_API_URL + "/v1/finance/transactions/" + TRANSACTION_ID,
  { headers: { Authorization: "Bearer " + TOKEN } },
);
if (!response.ok) {
  throw new Error(
    "E2E assert: transaction " +
      TRANSACTION_ID +
      " answered " +
      response.status,
  );
}
var body = json(response.body);
var item = body.item || body;
if (String(item.paid) !== String(EXPECT_PAID)) {
  throw new Error(
    "E2E assert: row paid " + item.paid + ", expected " + EXPECT_PAID,
  );
}
if (
  typeof EXPECT_VALUE !== "undefined" &&
  EXPECT_VALUE !== "" &&
  String(item.value) !== String(EXPECT_VALUE)
) {
  throw new Error(
    "E2E assert: row value " + item.value + ", expected " + EXPECT_VALUE,
  );
}
if (
  typeof EXPECT_ROUTINE_ID !== "undefined" &&
  EXPECT_ROUTINE_ID !== "" &&
  item.routineId !== EXPECT_ROUTINE_ID
) {
  throw new Error(
    "E2E assert: row routine " +
      item.routineId +
      ", expected " +
      EXPECT_ROUTINE_ID,
  );
}
