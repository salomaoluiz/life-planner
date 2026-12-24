// Maestro runScript (GraalJS). Acts on the swap requests of the token's user through the API (spec 177).
// Reads E2E_API_URL, TOKEN and ACTION (create, accept, refuse, cancel or owner) from env. accept, refuse and cancel
// need REQUEST_ID, or FIRST=true (the first incoming request of the token's user, found with GET /v1/routines/swap-requests).
// create: TASK_ID, DUE_DATE, KIND (PASS or SWAP), TARGET_USER_ID (empty = open to the family), SWAP_TASK_ID, SWAP_DUE_DATE
// and MESSAGE. owner: TASK_ID, DUE_DATE, USER_ID. Output: REQUEST_ID (the request that was created or acted on).
// Never logs the token.
function param(value) {
  return typeof value !== "undefined" ? value : "";
}
function call(method, path, body) {
  var options = {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
  };
  if (typeof body !== "undefined") {
    options.body = JSON.stringify(body);
  } else if (method === "POST") {
    // GraalJS http: a POST must carry a body, even when the endpoint takes none.
    options.body = "{}";
  }
  var response = http.request(E2E_API_URL + "/v1/routines" + path, {
    method: method,
    headers: options.headers,
    body: options.body,
  });
  if (!response.ok) {
    throw new Error(
      "E2E setup: swap request " +
        ACTION +
        " failed with status " +
        response.status,
    );
  }

  return response.body ? json(response.body) : {};
}
var action = ACTION;
var requestId = param(
  typeof REQUEST_ID === "undefined" ? undefined : REQUEST_ID,
);
var first = param(typeof FIRST === "undefined" ? undefined : FIRST) === "true";
if (action === "create") {
  var body = {
    dueDate: DUE_DATE,
    kind: param(typeof KIND === "undefined" ? undefined : KIND) || "PASS",
    taskId: TASK_ID,
    targetUserId:
      param(
        typeof TARGET_USER_ID === "undefined" ? undefined : TARGET_USER_ID,
      ) || null,
  };
  var swapTask = param(
    typeof SWAP_TASK_ID === "undefined" ? undefined : SWAP_TASK_ID,
  );
  if (swapTask !== "") {
    body.swapTaskId = swapTask;
    body.swapDueDate = SWAP_DUE_DATE;
  }
  var message = param(typeof MESSAGE === "undefined" ? undefined : MESSAGE);
  if (message !== "") {
    body.message = message;
  }
  output.REQUEST_ID = call("POST", "/swap-requests", body).item.id;
} else if (action === "owner") {
  call("PUT", "/tasks/" + TASK_ID + "/occurrences/" + DUE_DATE + "/owner", {
    userId: USER_ID,
  });
} else {
  if (first) {
    var incoming = call("GET", "/swap-requests").incoming;
    if (incoming.length === 0) {
      throw new Error("E2E setup: no incoming swap request");
    }
    requestId = incoming[0].id;
  }
  call("POST", "/swap-requests/" + requestId + "/" + action);
  output.REQUEST_ID = requestId;
}
