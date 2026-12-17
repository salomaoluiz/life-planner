// Maestro runScript (GraalJS). Creates a trip through the API (spec 143).
// Reads E2E_API_URL, TOKEN, USER_ID (the creator, the only member traveler) and NAME from env, plus the optional
// caller-scoped params OWNER (undefined = USER, or FAMILY), OWNER_ID (undefined = USER_ID), START_DAYS and END_DAYS
// (days from today, device local day; undefined = 5 and 9), STATUS (undefined = PLANNING), CURRENCY (undefined = none),
// COUNTRY (undefined = BR), DESTINATION (undefined = "Recife"), GUEST_ONLY ("true" = a guest is the only traveler) and
// WITH_GUEST ("true" = the creator AND a guest travel, spec 159). Spec 164: with STATUS IDEA there are no dates and
// WHEN_YEAR, WHEN_MONTH, DURATION_DAYS, ESTIMATE_MODE (TOTAL|PER_PERSON), ESTIMATE_AMOUNT (cents) and NOTES are sent
// when given.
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
// Spec 154: GUEST_ONLY = "true" makes the creator NOT a traveler (the Home card only shows trips the user travels on).
var guestOnly =
  param(typeof GUEST_ONLY === "undefined" ? undefined : GUEST_ONLY, "") ===
  "true";
var withGuest =
  param(typeof WITH_GUEST === "undefined" ? undefined : WITH_GUEST, "") ===
  "true";
function travelers() {
  if (guestOnly) {
    return [{ kind: "GUEST", name: "E2E Guest" }];
  }

  return withGuest
    ? [
        { kind: "MEMBER", userId: USER_ID },
        { kind: "GUEST", name: "E2E Guest" },
      ]
    : [{ kind: "MEMBER", userId: USER_ID }];
}
var owner = param(typeof OWNER === "undefined" ? undefined : OWNER, "USER");
var status = param(
  typeof STATUS === "undefined" ? undefined : STATUS,
  "PLANNING",
);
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
  name: NAME,
  ownerId: param(
    typeof OWNER_ID === "undefined" ? undefined : OWNER_ID,
    USER_ID,
  ),
  ownerType: owner,
  status: status,
  travelers: travelers(),
};
if (status !== "IDEA") {
  body.endDate = day(
    Number(param(typeof END_DAYS === "undefined" ? undefined : END_DAYS, "9")),
  );
  body.startDate = day(
    Number(
      param(typeof START_DAYS === "undefined" ? undefined : START_DAYS, "5"),
    ),
  );
}
var currency = param(
  typeof CURRENCY === "undefined" ? undefined : CURRENCY,
  undefined,
);
if (currency) {
  body.currency = currency;
}
// Spec 164: optional idea fields.
var whenYear = param(
  typeof WHEN_YEAR === "undefined" ? undefined : WHEN_YEAR,
  undefined,
);
var whenMonth = param(
  typeof WHEN_MONTH === "undefined" ? undefined : WHEN_MONTH,
  undefined,
);
var durationDays = param(
  typeof DURATION_DAYS === "undefined" ? undefined : DURATION_DAYS,
  undefined,
);
var estimateMode = param(
  typeof ESTIMATE_MODE === "undefined" ? undefined : ESTIMATE_MODE,
  undefined,
);
var estimateAmount = param(
  typeof ESTIMATE_AMOUNT === "undefined" ? undefined : ESTIMATE_AMOUNT,
  undefined,
);
var notes = param(typeof NOTES === "undefined" ? undefined : NOTES, undefined);
if (whenYear) {
  body.whenYear = Number(whenYear);
}
if (whenMonth && whenYear) {
  body.whenMonth = Number(whenMonth);
}
if (durationDays) {
  body.durationDays = Number(durationDays);
}
if (estimateMode && estimateAmount) {
  body.estimate = { amount: Number(estimateAmount), mode: estimateMode };
}
if (notes) {
  body.notes = notes;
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
