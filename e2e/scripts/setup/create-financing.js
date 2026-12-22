// Maestro runScript (GraalJS). Creates a financing through the API (spec 167): R$ 40.000,00, 1,49% a month, 25
// installments, the first one in the CURRENT month so its "To record" item exists at once.
// Reads E2E_API_URL, TOKEN, OWNER_ID, NAME, ACCOUNT_ID, CATEGORY_ID from env. Never logs the token.
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var now = new Date();
var response = http.post(E2E_API_URL + "/v1/finance/financings", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify({
    accountId: ACCOUNT_ID,
    amortizationMode: "REDUCE_TERM",
    categoryId: CATEGORY_ID,
    fees: [],
    installments: 25,
    name: NAME,
    owner: "USER",
    ownerId: OWNER_ID,
    paymentDay: 5,
    principal: 4000000,
    rateUnit: "MONTH",
    rateValue: 1.49,
    startMonth: now.getFullYear() + "-" + pad(now.getMonth() + 1),
  }),
});
if (!response.ok) {
  throw new Error("E2E setup: financing failed with status " + response.status);
}

var created = json(response.body);

output.FINANCING_ID = created.id;
// The installment of the current month is the "To record" item the flow records.
output.INBOX_ITEM_ID = created.current ? created.current.inboxItemId : "";
