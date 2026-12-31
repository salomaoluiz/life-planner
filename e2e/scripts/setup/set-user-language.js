// Maestro runScript (GraalJS). Saves the language of the user through the API (fix 14).
// Reads E2E_API_URL, TOKEN and LANGUAGE (en-US or pt-BR) from env. Never logs the token.
var response = http.request(E2E_API_URL + "/v1/user/me", {
  method: "PATCH",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify({ language: LANGUAGE }),
});
if (!response.ok) {
  throw new Error("E2E setup: language failed with status " + response.status);
}
