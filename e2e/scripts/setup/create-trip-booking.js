// Maestro runScript (GraalJS). Creates a booking of a trip through the API (spec 151, used by spec 152).
// Reads E2E_API_URL, TOKEN, TRIP_ID and TITLE from env, plus the optional KIND (undefined = ACTIVITY), STATUS (undefined = the API default) and START_DAYS
// (days from today, undefined = 5). Output: BOOKING_ID. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
function pad(value) {
  return value < 10 ? "0" + value : String(value);
}
function day(offset) {
  var date = new Date();
  date.setDate(date.getDate() + offset);

  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate())
  );
}
var response = http.post(
  E2E_API_URL + "/v1/travel/trips/" + TRIP_ID + "/bookings",
  {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({
      kind: param(typeof KIND === "undefined" ? undefined : KIND, "ACTIVITY"),
      start: {
        date: day(
          Number(
            param(
              typeof START_DAYS === "undefined" ? undefined : START_DAYS,
              "5",
            ),
          ),
        ),
      },
      status: param(
        typeof STATUS === "undefined" ? undefined : STATUS,
        undefined,
      ),
      title: TITLE,
    }),
  },
);
if (!response.ok) {
  throw new Error("E2E setup: booking failed with status " + response.status);
}
output.BOOKING_ID = json(response.body).item.id;
