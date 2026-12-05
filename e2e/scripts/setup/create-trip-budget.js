// Maestro runScript (GraalJS). Saves the budget of a trip through the API (spec 146).
// Reads E2E_API_URL, TOKEN, TRIP_ID, CATEGORY_ID (the only line), LINE_CENTS (undefined = 50000) and OTHER_CENTS
// (undefined = no Others amount). Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
var other = param(
  typeof OTHER_CENTS === "undefined" ? undefined : OTHER_CENTS,
  "",
);
var body = {
  lines: [
    {
      amount: Number(
        param(
          typeof LINE_CENTS === "undefined" ? undefined : LINE_CENTS,
          "50000",
        ),
      ),
      categoryId: CATEGORY_ID,
    },
  ],
  otherAmount: other === "" ? null : Number(other),
};
var response = http.put(
  E2E_API_URL + "/v1/travel/trips/" + TRIP_ID + "/budget",
  {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify(body),
  },
);
if (!response.ok) {
  throw new Error(
    "E2E setup: trip budget failed with status " + response.status,
  );
}
