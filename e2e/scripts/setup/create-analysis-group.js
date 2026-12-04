// Maestro runScript (GraalJS). Creates a Fundamental matrix group through the API (spec 142).
// Reads E2E_API_URL, TOKEN, OWNER_ID, NAME and ASSET_CLASS (default class of the group, PRIVATE when absent). Never logs the token.
var response = http.post(E2E_API_URL + "/v1/investments/analysis-groups", {
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + TOKEN,
  },
  body: JSON.stringify({
    classes: [
      {
        assetClass:
          typeof ASSET_CLASS === "undefined" || ASSET_CLASS === ""
            ? "PRIVATE"
            : ASSET_CLASS,
        isDefault: true,
      },
    ],
    kind: "WEIGHTED",
    name: NAME,
    ownerId: OWNER_ID,
    questions: [{ text: "Is the thesis still valid?" }],
    weight: 1,
  }),
});
if (!response.ok) {
  throw new Error(
    "E2E setup: analysis group failed with status " + response.status,
  );
}

output.GROUP_ID = json(response.body).id;
