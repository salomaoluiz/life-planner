// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN (the routine's user), ROUTINE_ID, GROUP_ID (a transaction of another
// user) and EXPECT_REASON (for example OWNER_NOT_ALLOWED). Spec 187: throws unless the link answers 422 ROUTINE_LINK_NOT_ALLOWED
// with that reason for the group; the body is always sent. Never logs the token.
var response = http.post(
  E2E_API_URL + "/v1/routines/" + ROUTINE_ID + "/expense-links",
  {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({
      items: [{ groupId: GROUP_ID, groupType: "SINGLE" }],
    }),
  },
);
if (response.status !== 422) {
  throw new Error(
    "E2E assert: the link expected 422 but got " + response.status,
  );
}
var body = json(response.body);
if (body.code !== "ROUTINE_LINK_NOT_ALLOWED") {
  throw new Error("E2E assert: the link refusal code is " + body.code);
}
var reasons = (body.items || []).filter(function (entry) {
  return entry.groupId === GROUP_ID && entry.reason === EXPECT_REASON;
});
if (reasons.length !== 1) {
  throw new Error("E2E assert: no refusal " + EXPECT_REASON + " for the group");
}
