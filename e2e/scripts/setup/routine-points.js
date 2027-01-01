// Maestro runScript (GraalJS). Acts on the points of a family through the API as the token's user (spec 189).
// Reads E2E_API_URL, TOKEN and ACTION from env. ACTION:
//   enable  - FAMILY_ID: turns the family's points on.
//   reward  - FAMILY_ID, NAME, POINTS: creates a reward. Output: REWARD_ID.
//   redeem  - REWARD_ID: asks for a reward. Output: REQUEST_ID.
//   request - FAMILY_ID: the first open request of the family. Output: REQUEST_ID.
// Never logs the token.
function call(method, path, body) {
  var response = http.request(E2E_API_URL + "/v1/routines" + path, {
    method: method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: method === "GET" ? undefined : JSON.stringify(body || {}),
  });
  if (!response.ok) {
    throw new Error(
      "E2E setup: points " + ACTION + " failed with status " + response.status,
    );
  }

  return response.body ? json(response.body) : {};
}
if (ACTION === "enable") {
  call("PUT", "/points/settings", { enabled: true, familyId: FAMILY_ID });
} else if (ACTION === "reward") {
  output.REWARD_ID = call("POST", "/rewards", {
    familyId: FAMILY_ID,
    name: NAME,
    points: Number(POINTS),
  }).item.id;
} else if (ACTION === "redeem") {
  output.REQUEST_ID = call("POST", "/rewards/" + REWARD_ID + "/redemptions", {})
    .item.id;
} else if (ACTION === "request") {
  var requests = call("GET", "/points?familyId=" + FAMILY_ID).requests;
  if (!requests || requests.length === 0) {
    throw new Error("E2E setup: no open points request");
  }
  output.REQUEST_ID = requests[0].id;
} else {
  throw new Error("E2E setup: unknown points action " + ACTION);
}
