// Maestro runScript (GraalJS). Creates a finance inbox item (spec 165) through the token-only external endpoint.
// Reads E2E_API_URL, API_TOKEN (the raw lpt_ token from create-api-token), DESCRIPTION, AMOUNT (string, e.g. "R$ 12,34")
// and the optional caller-scoped params SOURCE, KIND (undefined = EXPENSE) and DATE from env. Writes INBOX_ITEM_ID
// and INBOX_MESSAGE to output. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value ? value : fallback;
}
var response = http.post(E2E_API_URL + "/v1/finance/inbox", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + API_TOKEN,
  },
  body: JSON.stringify({
    amount: AMOUNT,
    date: param(typeof DATE === "undefined" ? undefined : DATE, undefined),
    description: DESCRIPTION,
    kind: param(typeof KIND === "undefined" ? undefined : KIND, "EXPENSE"),
    source: param(
      typeof SOURCE === "undefined" ? undefined : SOURCE,
      undefined,
    ),
  }),
});
if (!response.ok) {
  throw new Error(
    "E2E setup: inbox item failed with status " + response.status,
  );
}
var body = json(response.body);
output.INBOX_ITEM_ID = body.id;
output.INBOX_MESSAGE = body.message;
