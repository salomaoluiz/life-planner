import { apiTokenKeys } from "./apiTokenKeys";

it("SHOULD keep every key under the api token root", () => {
  expect(apiTokenKeys.all()).toEqual(["apiToken"]);
  expect(apiTokenKeys.list()).toEqual(["apiToken", "list"]);
});
