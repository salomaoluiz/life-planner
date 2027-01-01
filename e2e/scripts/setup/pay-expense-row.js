// Maestro runScript (GraalJS). Marks one finance row paid through the API (spec 188: the undo of a DONE mark is refused once the
// expense it made is paid). Reads E2E_API_URL, TOKEN and TRANSACTION_ID from env. Never logs the token.
var response = http.request(
  E2E_API_URL + "/v1/finance/transactions/" + TRANSACTION_ID,
  {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({ paid: true, scope: "ONLY_THIS" }),
  },
);
if (!response.ok) {
  throw new Error("E2E setup: pay row failed with status " + response.status);
}
