// Maestro runScript (GraalJS). Saves a routine as a template through the API (spec 184).
// Reads E2E_API_URL, TOKEN, ROUTINE_ID, NAME and USER_ID from env, plus the optional caller-scoped params OWNER (undefined
// = USER, or FAMILY) and OWNER_ID (undefined = USER_ID). Output: TEMPLATE_ID. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
var body = {
  mode: "NEW",
  name: NAME,
  ownerId: param(
    typeof OWNER_ID === "undefined" ? undefined : OWNER_ID,
    USER_ID,
  ),
  ownerType: param(typeof OWNER === "undefined" ? undefined : OWNER, "USER"),
};
var response = http.post(
  E2E_API_URL + "/v1/routines/" + ROUTINE_ID + "/save-as-template",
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
    "E2E setup: routine template failed with status " + response.status,
  );
}

output.TEMPLATE_ID = json(response.body).template.id;
