// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN, TYPE and EXPECTED ("true" or "false").
// Throws unless the saved preference of that notification type has that value. Maestro on the web cannot read the
// checked state of a switch, so the flows assert the stored value. Never logs the token.
var response = http.get(E2E_API_URL + "/v1/notifications/preferences", {
  headers: { Authorization: "Bearer " + TOKEN },
});
if (!response.ok) {
  throw new Error("E2E assert: preferences failed with status " + response.status);
}
var types = json(response.body).types;
var actual = types[TYPE] === true ? "true" : "false";
if (actual !== String(EXPECTED)) {
  throw new Error(
    "E2E assert: type " + TYPE + " expected " + EXPECTED + " but got " + actual,
  );
}
