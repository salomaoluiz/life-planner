// Maestro runScript (GraalJS). Creates a credit card whose latest invoice is already CLOSED and listed TODAY, with one
// plain purchase and one split of three parts (120,00, 50,00 and a discount of 4,40) on it, through the API (spec 130).
// Same dates as create-card-purchase.js. Reads E2E_API_URL, TOKEN, OWNER_ID, CATEGORY_ID, TITLE, PURCHASE_NAME and
// SPLIT_NAME from env. Never logs the token.
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
var headers = {
  "Content-Type": "application/json",
  Authorization: "Bearer " + TOKEN,
};
var now = new Date();
var yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
var purchaseDate =
  yesterday.getFullYear() +
  "-" +
  pad(yesterday.getMonth() + 1) +
  "-" +
  pad(yesterday.getDate());

var card = http.post(E2E_API_URL + "/v1/finance/credit-cards", {
  headers: headers,
  body: JSON.stringify({
    brand: "VISA",
    closingDay: yesterday.getDate(),
    color: "#6366F1",
    dueDay: now.getDate(),
    lastDigits: "1234",
    limit: 500000,
    owner: "USER",
    ownerId: OWNER_ID,
    title: TITLE,
  }),
});
if (!card.ok) {
  throw new Error("E2E setup: credit card failed with status " + card.status);
}
var cardId = json(card.body).id;

var purchase = http.post(E2E_API_URL + "/v1/finance/transactions", {
  headers: headers,
  body: JSON.stringify({
    categoryId: CATEGORY_ID,
    creditCardId: cardId,
    date: purchaseDate,
    description: PURCHASE_NAME,
    owner: "USER",
    ownerId: OWNER_ID,
    type: "EXPENSE",
    value: 1850,
  }),
});
if (!purchase.ok) {
  throw new Error(
    "E2E setup: card purchase failed with status " + purchase.status,
  );
}

var split = http.post(
  E2E_API_URL + "/v1/finance/splits?today=" + now.toISOString().slice(0, 10),
  {
    headers: headers,
    body: JSON.stringify({
      creditCardId: cardId,
      date: purchaseDate,
      description: SPLIT_NAME,
      parts: [
        { categoryId: CATEGORY_ID, type: "EXPENSE", value: 12000 },
        {
          categoryId: CATEGORY_ID,
          description: "Detergente",
          type: "EXPENSE",
          value: 5000,
        },
        { systemKey: "SPLIT_ADJUSTMENT", type: "EXPENSE", value: -440 },
      ],
    }),
  },
);
if (!split.ok) {
  throw new Error("E2E setup: card split failed with status " + split.status);
}

output.CARD_ID = cardId;
output.CLOSED_MONTH = purchaseDate.slice(0, 7);
