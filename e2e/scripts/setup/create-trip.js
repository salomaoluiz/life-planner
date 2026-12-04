// Maestro runScript (GraalJS). Creates a trip through the API (spec 143).
// Reads E2E_API_URL, TOKEN, USER_ID (the creator, the only member traveler) and NAME from env, plus the optional
// caller-scoped params OWNER (undefined = USER, or FAMILY), OWNER_ID (undefined = USER_ID), START_DAYS and END_DAYS
// (days from today, device local day; undefined = 5 and 9), STATUS (undefined = PLANNING), CURRENCY (undefined = none),
// COUNTRY (undefined = BR) and DESTINATION (undefined = "Recife").
// Never logs the token.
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
var owner = param(typeof OWNER === "undefined" ? undefined : OWNER, "USER");
var body = {
  destinations: [
    {
      countryCode: param(
        typeof COUNTRY === "undefined" ? undefined : COUNTRY,
        "BR",
      ),
      name: param(
        typeof DESTINATION === "undefined" ? undefined : DESTINATION,
        "Recife",
      ),
    },
  ],
  endDate: day(
    Number(param(typeof END_DAYS === "undefined" ? undefined : END_DAYS, "9")),
  ),
  name: NAME,
  ownerId: param(
    typeof OWNER_ID === "undefined" ? undefined : OWNER_ID,
    USER_ID,
  ),
  ownerType: owner,
  startDate: day(
    Number(
      param(typeof START_DAYS === "undefined" ? undefined : START_DAYS, "5"),
    ),
  ),
  status: param(typeof STATUS === "undefined" ? undefined : STATUS, "PLANNING"),
  travelers: [{ kind: "MEMBER", userId: USER_ID }],
};
var currency = param(
  typeof CURRENCY === "undefined" ? undefined : CURRENCY,
  undefined,
);
if (currency) {
  body.currency = currency;
}
var response = http.post(E2E_API_URL + "/v1/travel/trips?today=" + day(0), {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify(body),
});
if (!response.ok) {
  throw new Error("E2E setup: trip failed with status " + response.status);
}

output.TRIP_ID = json(response.body).item.id;
