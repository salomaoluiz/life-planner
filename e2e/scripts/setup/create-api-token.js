// Maestro runScript (GraalJS). Creates a scoped API token (spec 165) through the API.
// Reads E2E_API_URL, TOKEN (JWT), OWNER_ID, NAME (undefined = "E2E Shortcut") from env, plus the optional
// caller-scoped EXPIRES_IN (undefined = NEVER; DAYS_90 or YEAR_1). Writes API_TOKEN_ID and the raw token as
// API_TOKEN to output. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value ? value : fallback;
}
var response = http.post(E2E_API_URL + "/v1/api-tokens", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify({
    expiresIn: param(
      typeof EXPIRES_IN === "undefined" ? undefined : EXPIRES_IN,
      "NEVER",
    ),
    name: param(typeof NAME === "undefined" ? undefined : NAME, "E2E Shortcut"),
    ownerId: OWNER_ID,
    scope: "FINANCE_INBOX_CREATE",
  }),
});
if (!response.ok) {
  throw new Error("E2E setup: api token failed with status " + response.status);
}
var body = json(response.body);
output.API_TOKEN_ID = body.item.id;
output.API_TOKEN = body.token;
