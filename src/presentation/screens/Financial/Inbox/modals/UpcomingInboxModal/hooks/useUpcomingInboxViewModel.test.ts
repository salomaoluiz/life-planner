import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";

import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import useUpcomingInbox from "@screens/Financial/hooks/useUpcomingInbox";

import useUpcomingInboxViewModel, {
  initialFilter,
} from "./useUpcomingInboxViewModel";

const mockCloseModal = jest.fn();

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@screens/Financial/hooks/useUpcomingInbox");
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ closeModal: mockCloseModal }),
}));

const refetch = jest.fn();
const dto = new InboxUpcomingDTO({
  from: "2027-01",
  fxMissingCount: 0,
  items: [],
  origins: [],
  to: "2027-12",
  totals: {
    amount: 0,
    byMonth: [],
    bySource: { FINANCING: 0, GOAL: 0, REINVESTMENT: 0 },
    count: 0,
  },
});

function setup(query: Record<string, unknown>) {
  jest.mocked(useUpcomingInbox).mockReturnValue({
    languageTag: "en-US",
    owners: {},
    query: { refetch, ...query },
  } as never);

  return renderHook(() => useUpcomingInboxViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({});
});

describe("initialFilter", () => {
  it("SHOULD pick the origin, then the type, then everything", () => {
    expect(initialFilter({ originId: "o1", source: "GOAL" })).toBe("origin:o1");
    expect(initialFilter({ source: "GOAL" })).toBe("GOAL");
    expect(initialFilter({ source: "nope" })).toBe("all");
    expect(initialFilter({})).toBe("all");
  });
});

describe("useUpcomingInboxViewModel", () => {
  it("SHOULD load, then build the model AND switch the filter", () => {
    const loading = setup({ data: undefined, error: null });

    expect(loading.result.current.isLoading).toBe(true);

    const { result } = setup({ data: dto, error: null });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.model?.isEmpty).toBe(true);

    act(() => result.current.onFilterChange("GOAL"));

    expect(result.current.filter).toBe("GOAL");
  });

  it("SHOULD flag the error only without data AND retry", async () => {
    const { result } = setup({ data: undefined, error: new Error("x") });

    expect(result.current.isError).toBe(true);

    await result.current.onRetry();

    expect(refetch).toHaveBeenCalled();
    expect(
      setup({ data: dto, error: new Error("x") }).result.current.isError,
    ).toBe(false);
  });

  it("SHOULD close the modal AND open the origin of a pressed row, never a record", () => {
    jest.useFakeTimers();
    const { result } = setup({ data: dto, error: null });

    result.current.onRowPress({
      originId: "fin-1",
      source: "FINANCING",
    } as never);

    jest.runAllTimers();
    jest.useRealTimers();

    expect(mockCloseModal).toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith(
      "/financial/financing/detail/fin-1",
    );
  });
});
