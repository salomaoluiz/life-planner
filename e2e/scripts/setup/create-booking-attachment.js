// Maestro runScript (GraalJS). Attaches a fake file to a booking through the API (spec 152). The files live in
// `e2e/fixtures/travel` (a one-page PDF and a 1x1 JPEG made for the tests, never real documents).
// Reads E2E_API_URL, TOKEN, BOOKING_ID and FILE_PATH (relative to the flow) from env, plus the optional NAME.
// Never logs the token.
var form = [{ name: "file", filePath: FILE_PATH }];

if (typeof NAME !== "undefined" && NAME !== "") {
  form.push({ name: "name", value: NAME });
}

var response = http.post(
  E2E_API_URL + "/v1/travel/bookings/" + BOOKING_ID + "/attachments",
  {
    headers: { Authorization: "Bearer " + TOKEN },
    multipartForm: form,
  },
);
if (!response.ok) {
  throw new Error(
    "E2E setup: attachment failed with status " + response.status,
  );
}
