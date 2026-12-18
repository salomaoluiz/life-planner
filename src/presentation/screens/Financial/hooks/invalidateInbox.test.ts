import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateInbox from "./invalidateInbox";

jest.mock("@infrastructure/fetcher");

it("SHOULD invalidate every inbox query", async () => {
  await invalidateInbox();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["finance", "inbox"]);
});
