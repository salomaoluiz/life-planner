// Maestro runScript (GraalJS). Deletes every room of an owner through the API (spec 185): the seed record stays, so the owner
// is never reseeded. Reads E2E_API_URL, TOKEN and OWNER_ID (the user id) from env. Never logs the token.
var list = http.get(
  E2E_API_URL + "/v1/routines/rooms?locale=en-US&ownerId=" + OWNER_ID,
  { headers: { Authorization: "Bearer " + TOKEN } },
);
if (!list.ok) {
  throw new Error("E2E setup: rooms failed with status " + list.status);
}
json(list.body).items.forEach(function (room) {
  var response = http.delete(E2E_API_URL + "/v1/routines/rooms/" + room.id, {
    headers: { Authorization: "Bearer " + TOKEN },
  });
  if (!response.ok) {
    throw new Error(
      "E2E setup: room delete failed with status " + response.status,
    );
  }
});
