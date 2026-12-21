import withInboxFlag from "./inboxQuery";

const mockGetIncludeInbox = jest.fn();

jest.mock("@infrastructure/storage", () => ({
  financePreferences: { getIncludeInbox: () => mockGetIncludeInbox() },
}));

describe("withInboxFlag", () => {
  it("SHOULD keep the url WHEN the switch is on", () => {
    mockGetIncludeInbox.mockReturnValue(true);

    expect(withInboxFlag("/v1/finance/month?month=2026-11")).toBe(
      "/v1/finance/month?month=2026-11",
    );
  });

  it("SHOULD add includeInbox=false WHEN it is off, with the right separator", () => {
    mockGetIncludeInbox.mockReturnValue(false);

    expect(withInboxFlag("/v1/finance/month?month=2026-11")).toBe(
      "/v1/finance/month?month=2026-11&includeInbox=false",
    );
    expect(withInboxFlag("/v1/finance/credit-cards/overview")).toBe(
      "/v1/finance/credit-cards/overview?includeInbox=false",
    );
  });
});
