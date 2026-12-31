// Maestro runScript (GraalJS). Creates a routine room through the API (spec 185).
// Reads E2E_API_URL, TOKEN, OWNER_ID (the user or family id) and NAME from env, plus the optional caller-scoped params
// OWNER_TYPE (USER by default, or FAMILY), COLOR ("#RRGGBB", "#3F4AC0" by default) and ICON (a category icon name, "home" by
// default). The first write of an owner seeds the 7 suggested rooms first (en-US). Output: ROOM_ID. Never logs the token.
function param(value, fallback) {
  return typeof value !== "undefined" && value !== "" ? value : fallback;
}
var body = {
  color: param(typeof COLOR === "undefined" ? undefined : COLOR, "#3F4AC0"),
  icon: param(typeof ICON === "undefined" ? undefined : ICON, "home"),
  locale: "en-US",
  name: NAME,
  ownerId: OWNER_ID,
  ownerType: param(
    typeof OWNER_TYPE === "undefined" ? undefined : OWNER_TYPE,
    "USER",
  ),
};
var response = http.post(E2E_API_URL + "/v1/routines/rooms", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify(body),
});
if (!response.ok) {
  throw new Error(
    "E2E setup: routine room failed with status " + response.status,
  );
}

output.ROOM_ID = json(response.body).item.id;
