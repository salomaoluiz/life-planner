// Maestro runScript (GraalJS). Writes a comment on an occurrence through the API as the token's user (spec 190).
// Reads E2E_API_URL, TOKEN, TASK_ID, DUE_DATE and BODY from env. The body may carry `@{userId}` tokens (family routines
// only). Output: COMMENT_ID. Never logs the token.
var response = http.request(
  E2E_API_URL +
    "/v1/routines/tasks/" +
    TASK_ID +
    "/occurrences/" +
    DUE_DATE +
    "/comments",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({ body: BODY }),
  },
);
if (!response.ok) {
  throw new Error("E2E setup: comment failed with status " + response.status);
}
output.COMMENT_ID = json(response.body).item.id;
