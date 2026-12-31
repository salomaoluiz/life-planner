import { render } from "@tests";

import { useProviderLoader } from "@providers/loader";

import useSyncUserLanguage from "./useSyncUserLanguage";
import UserLanguageSync from "./UserLanguageSync";

jest.mock("@providers/loader");
jest.mock("./useSyncUserLanguage");

function givenLoading(isLoading: boolean) {
  jest.mocked(useProviderLoader).mockReturnValue({ isLoading } as never);
}

beforeEach(() => jest.clearAllMocks());

// The sync reads the i18next translation hook, which suspends until i18n is initialised; mounted above the
// app loader it froze the whole tree (blank page, i18n never initialised).
it("SHOULD NOT run the sync WHEN the app is still loading", () => {
  givenLoading(true);

  render(<UserLanguageSync />);

  expect(useSyncUserLanguage).not.toHaveBeenCalled();
});

it("SHOULD run the sync WHEN the app finished loading", () => {
  givenLoading(false);

  render(<UserLanguageSync />);

  expect(useSyncUserLanguage).toHaveBeenCalled();
});
