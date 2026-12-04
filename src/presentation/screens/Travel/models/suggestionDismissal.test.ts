import { TripStatus } from "@domain/entities/travel/TripEntities";
import { asyncStorage } from "@infrastructure/storage";

import {
  dismissSuggestion,
  isSuggestionDismissed,
} from "./suggestionDismissal";

jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD store the dismissal by trip and suggested status", () => {
  dismissSuggestion("t-1", TripStatus.IN_PROGRESS);

  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "@travel_suggestion_dismissed:t-1:IN_PROGRESS",
    "1",
  );
});

it("SHOULD be dismissed only for the same trip AND the same suggested status", () => {
  jest
    .mocked(asyncStorage.getString)
    .mockImplementation((key) =>
      key === "@travel_suggestion_dismissed:t-1:IN_PROGRESS" ? "1" : null,
    );

  expect(isSuggestionDismissed("t-1", TripStatus.IN_PROGRESS)).toBe(true);
  expect(isSuggestionDismissed("t-1", TripStatus.DONE)).toBe(false);
  expect(isSuggestionDismissed("t-2", TripStatus.IN_PROGRESS)).toBe(false);
});
