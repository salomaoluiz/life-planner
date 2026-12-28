// Maestro runScript (GraalJS). Creates a routine through the API (spec 173).
// Reads E2E_API_URL, TOKEN, USER_ID (the creator) and NAME from env, plus the optional caller-scoped params OWNER
// (undefined = USER, or FAMILY) and OWNER_ID (undefined = USER_ID). Output: ROUTINE_ID. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
var body = {
  name: NAME,
  ownerId: param(
    typeof OWNER_ID === "undefined" ? undefined : OWNER_ID,
    USER_ID,
  ),
  ownerType: param(typeof OWNER === "undefined" ? undefined : OWNER, "USER"),
};
var response = http.post(E2E_API_URL + "/v1/routines", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify(body),
});
if (!response.ok) {
  throw new Error("E2E setup: routine failed with status " + response.status);
}

output.ROUTINE_ID = json(response.body).item.id;
