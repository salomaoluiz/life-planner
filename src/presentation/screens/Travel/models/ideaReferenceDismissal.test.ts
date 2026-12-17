import { asyncStorage } from "@infrastructure/storage";

import {
  dismissIdeaReference,
  isIdeaReferenceDismissed,
} from "./ideaReferenceDismissal";

jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD store the hidden From the idea card by trip on this device (spec 164 FR 16)", () => {
  dismissIdeaReference("trip-1");

  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "@travel_idea_reference_dismissed:trip-1",
    "1",
  );
});

it("SHOULD be hidden only for the trip that hid it", () => {
  jest
    .mocked(asyncStorage.getString)
    .mockImplementation((key) =>
      key === "@travel_idea_reference_dismissed:trip-1" ? "1" : null,
    );

  expect(isIdeaReferenceDismissed("trip-1")).toBe(true);
  expect(isIdeaReferenceDismissed("trip-2")).toBe(false);
});
