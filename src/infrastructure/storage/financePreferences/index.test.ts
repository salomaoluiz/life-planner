import {
  getIncludeInbox,
  setIncludeInbox,
  subscribeIncludeInbox,
} from "./index";

const mockStore = new Map<string, string>();

jest.mock("../gets", () => ({
  getString: (key: string) => mockStore.get(key) ?? null,
}));
jest.mock("../sets", () => ({
  setString: (key: string, value: string) => mockStore.set(key, value),
}));

beforeEach(() => mockStore.clear());

describe("includeInbox preference (spec 166 FR 19)", () => {
  it("SHOULD default to on", () => {
    expect(getIncludeInbox()).toBe(true);
  });

  it("SHOULD keep false until it is turned on again", () => {
    setIncludeInbox(false);
    expect(getIncludeInbox()).toBe(false);
    setIncludeInbox(true);
    expect(getIncludeInbox()).toBe(true);
  });

  it("SHOULD tell the subscribers AND stop after unsubscribe", () => {
    const listener = jest.fn();
    const unsubscribe = subscribeIncludeInbox(listener);

    setIncludeInbox(false);
    unsubscribe();
    setIncludeInbox(true);

    expect(listener).toHaveBeenCalledTimes(1);
  });
});
