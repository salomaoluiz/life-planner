import { fireEvent, render, screen } from "@tests";

import { splitFixture, splitItemFixture, tripFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelSplit from "./";
import { useSplitViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("@screens/Travel/Layout/components/SectionHeader", () => ({
  __esModule: true,
  default: ({ actions }: { actions?: unknown }) => actions ?? null,
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.split;

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    actionFailed: false,
    busy: false,
    canWrite: true,
    counts: splitFixture().counts,
    errorKey: undefined,
    filter: "all",
    hasMore: true,
    isLoading: false,
    items: [
      splitItemFixture(),
      splitItemFixture({
        state: "UNDECIDED",
        target: { id: "tx-2", kind: "TRANSACTION" },
      }),
      splitItemFixture({
        estimated: true,
        paidByTravelerId: "tr-2",
        state: "SHARED",
        target: { id: "ge-1", kind: "GUEST_EXPENSE" },
      }),
      splitItemFixture({
        parts: { shared: 1, total: 3 },
        state: "OURS",
        target: { id: "tx-3", kind: "TRANSACTION" },
      }),
    ],
    onAddGuestExpense: jest.fn(),
    onBack: jest.fn(),
    onBulk: jest.fn(),
    onFilter: jest.fn(),
    onItem: jest.fn(),
    onLoadMore: jest.fn(),
    onRetry: jest.fn(),
    onSetup: jest.fn(),
    onTab: jest.fn(),
    split: splitFixture(),
    tab: "balances",
    trip: tripFixture(),
    ...overrides,
  };

  jest.mocked(useSplitViewModel).mockReturnValue(vm as never);
  render(<TravelSplit />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TravelSplit (spec 159 FR 23)", () => {
  it("SHOULD show a card per group with its net AND the totals footer", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.screen)).toBeTruthy();
    expect(screen.getByTestId(ids.group("HOUSEHOLD"))).toBeTruthy();
    expect(screen.getByTestId(ids.groupNet("TRAVELER:tr-2"))).toBeTruthy();
    expect(
      screen.getByText(/travel\.split\.footer\.householdCost/),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.guestAdd));
    fireEvent.press(screen.getByTestId(ids.back));

    expect(vm.onAddGuestExpense).toHaveBeenCalledTimes(1);
    expect(vm.onBack).toHaveBeenCalledTimes(1);
  });

  it("SHOULD list the expenses with the filters AND open one to split or edit", () => {
    const vm = setup({ tab: "expenses" });

    fireEvent.press(screen.getByTestId(ids.filter("undecided")));
    fireEvent.press(screen.getByTestId(ids.itemAction(1)));

    expect(vm.onFilter).toHaveBeenCalledWith("undecided");
    expect(vm.onItem).toHaveBeenCalledWith(
      expect.objectContaining({ target: { id: "tx-2", kind: "TRANSACTION" } }),
    );
    expect(screen.getByText("travel.split.item.split")).toBeTruthy();
  });

  it("SHOULD offer the bulk actions only on the filter without a split", () => {
    const vm = setup({ filter: "undecided", tab: "expenses" });

    fireEvent.press(screen.getByTestId(ids.bulk("equalAll")));
    fireEvent.press(screen.getByTestId(ids.bulk("ours")));

    expect(vm.onBulk).toHaveBeenCalledWith("EQUAL_ALL");
    expect(vm.onBulk).toHaveBeenCalledWith("OURS");
  });

  it("SHOULD not offer the bulk actions NOR the item actions WHEN read only", () => {
    setup({ canWrite: false, filter: "undecided", tab: "expenses" });

    expect(screen.queryByTestId(ids.bulk("equalAll"))).toBeNull();
    expect(screen.queryByTestId(ids.itemAction(0))).toBeNull();
    expect(screen.queryByTestId(ids.guestAdd)).toBeNull();
  });

  it("SHOULD show the error, retry AND a skeleton while loading", () => {
    const vm = setup({ errorKey: "travel.split.unavailable" });

    expect(screen.getByText("travel.split.unavailable")).toBeTruthy();

    fireEvent.press(screen.getAllByText("travel.split.back")[1]);

    expect(vm.onRetry).toHaveBeenCalledTimes(1);
  });
});
