// Maestro runScript (GraalJS). Reads E2E_API_URL, TOKEN and OWNER_ID (the user id), plus the optional caller-scoped params
// EXPECTED_COUNT (the number of rooms; "-1" or absent = not checked), NAME (a room name), EXPECT_PRESENT ("true" by default,
// "false" = NAME must be absent) and NAMES (comma separated names that must all be present). Spec 185: reads
// `GET /v1/routines/rooms` (en-US; the first read of an owner seeds the 7 suggested rooms). Output: ROOM_ID (the id of NAME,
// "" when absent) and ROOM_COUNT. Throws a readable error on any mismatch. Never logs the token.
function param(value) {
  return typeof value === "undefined" ? "" : String(value);
}
var response = http.get(
  E2E_API_URL + "/v1/routines/rooms?locale=en-US&ownerId=" + OWNER_ID,
  { headers: { Authorization: "Bearer " + TOKEN } },
);
if (!response.ok) {
  throw new Error("E2E assert: rooms failed with status " + response.status);
}
var items = json(response.body).items;
var names = items.map(function (room) {
  return room.name;
});
var expectedCount = param(
  typeof EXPECTED_COUNT === "undefined" ? undefined : EXPECTED_COUNT,
);
if (expectedCount !== "" && expectedCount !== "-1" && items.length !== Number(expectedCount)) {
  throw new Error(
    "E2E assert: expected " + expectedCount + " rooms but got " + items.length,
  );
}
var many = param(typeof NAMES === "undefined" ? undefined : NAMES);
if (many !== "") {
  many.split(",").forEach(function (name) {
    if (names.indexOf(name) < 0) {
      throw new Error("E2E assert: room " + name + " is missing");
    }
  });
}
var name = param(typeof NAME === "undefined" ? undefined : NAME);
var present =
  param(typeof EXPECT_PRESENT === "undefined" ? undefined : EXPECT_PRESENT) !==
  "false";
var found = items.filter(function (room) {
  return room.name === name;
});
if (name !== "") {
  if (present && found.length !== 1) {
    throw new Error("E2E assert: expected one room " + name + " but got " + found.length);
  }
  if (!present && found.length !== 0) {
    throw new Error("E2E assert: room " + name + " should be absent");
  }
}

output.ROOM_ID = found.length === 1 ? found[0].id : "";
output.ROOM_COUNT = String(items.length);
