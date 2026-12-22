// Maestro runScript (GraalJS). Creates a savings goal through the API (spec 168): R$ 3.000,00 in 7 months (this month
// and the next 6), one account source that counts its whole balance, the item on day 1 so its "To record" item exists
// at once. Reads E2E_API_URL, TOKEN, OWNER_ID, NAME and SOURCE_ACCOUNT_ID from env, plus the optional caller-scoped
// ORIGIN_ACCOUNT_ID (the account the money leaves from; undefined = none). Never logs the token.
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var deadline = new Date();
deadline.setDate(1);
deadline.setMonth(deadline.getMonth() + 6);
var body = {
  deadlineMonth: deadline.getFullYear() + "-" + pad(deadline.getMonth() + 1),
  itemDay: 1,
  name: NAME,
  owner: "USER",
  ownerId: OWNER_ID,
  sources: [
    { accountId: SOURCE_ACCOUNT_ID, kind: "ACCOUNT", mode: "WHOLE_BALANCE" },
  ],
  target: 300000,
};
if (typeof ORIGIN_ACCOUNT_ID !== "undefined" && ORIGIN_ACCOUNT_ID) {
  body.originAccountId = ORIGIN_ACCOUNT_ID;
}
var response = http.post(E2E_API_URL + "/v1/finance/goals", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify(body),
});
if (!response.ok) {
  throw new Error("E2E setup: goal failed with status " + response.status);
}

var created = json(response.body);

output.GOAL_ID = created.id;
// The item of the current month is the "To record" item the flows record or skip.
output.GOAL_INBOX_ITEM_ID =
  created.current && created.current.item ? created.current.item.id : "";
