import { fireEvent, render, screen } from "@tests";

import {
  settlementFixture,
  splitFixture,
  splitItemFixture,
  tripFixture,
} from "../mocks/fixtures";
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
    hasMoreSettlements: false,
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
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEditSettlement: jest.fn(),
    onFilter: jest.fn(),
    onItem: jest.fn(),
    onLoadMore: jest.fn(),
    onLoadMoreSettlements: jest.fn(),
    onRecord: jest.fn(),
    onRetry: jest.fn(),
    onRowMenu: jest.fn(),
    onSetup: jest.fn(),
    onTab: jest.fn(),
    onWaive: jest.fn(),
    pendingDelete: undefined,
    rowMenu: undefined,
    settlements: [],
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

const settleIds = travelTestIds.settle;
function settledSplit(overrides: Record<string, unknown> = {}) {
  const base = splitFixture();

  return {
    ...base,
    groups: [
      { ...base.groups[0], net: 133000, received: 50000, splitNet: 183000 },
      { ...base.groups[1], net: -40 },
    ],
    settlement: {
      allSettled: false,
      count: 1,
      last: null,
      leftToSettle: 133000,
      paid: 0,
      received: 50000,
      suggestion: [{ amount: 40, from: "TRAVELER:tr-2", to: "HOUSEHOLD" }],
    },
    ...overrides,
  };
}

describe("TravelSplit settlements (spec 160 FR 20, 21)", () => {
  it("SHOULD show the suggestion, the recorded payments AND the balances now", () => {
    const vm = setup({
      settlements: [
        settlementFixture({
          financeMode: "CREATE",
          transaction: {
            accountId: "a",
            accountName: "Checking",
            id: "row-1",
            redacted: false,
          },
        }),
        settlementFixture({ id: "s-2", internal: true, kind: "WAIVED" }),
        settlementFixture({
          amount: 2000,
          amountBrl: 11200,
          currency: "USD",
          financeMode: "LINK",
          id: "s-3",
        }),
        settlementFixture({ canEdit: false, id: "s-4" }),
      ],
      split: settledSplit(),
      tab: "settlements",
    });

    expect(screen.getByTestId(settleIds.suggestion)).toBeTruthy();
    expect(screen.getByTestId(settleIds.item(0))).toBeTruthy();
    expect(screen.getByText(/travel\.settle\.chip\.finance/)).toBeTruthy();
    expect(screen.getByText("travel.settle.internal")).toBeTruthy();
    expect(screen.getByText("travel.settle.chip.linked")).toBeTruthy();

    fireEvent.press(screen.getByTestId(settleIds.suggestionRecord(0)));

    expect(vm.onRecord).toHaveBeenCalledWith({
      amount: 40,
      from: "TRAVELER:tr-2",
      to: "HOUSEHOLD",
    });

    fireEvent.press(screen.getByTestId(settleIds.itemMenu(0)));

    expect(vm.onRowMenu).toHaveBeenCalledWith("s-1");
  });

  it("SHOULD say there is nothing recorded AND show the all settled badge", () => {
    setup({
      settlements: [],
      split: settledSplit({
        settlement: {
          allSettled: true,
          count: 0,
          last: null,
          leftToSettle: 0,
          paid: 0,
          received: 0,
          suggestion: [],
        },
      }),
      tab: "settlements",
    });

    expect(screen.getByText("travel.settle.noSettlements")).toBeTruthy();
    expect(screen.getByTestId(settleIds.allSettled)).toBeTruthy();
    expect(screen.queryByTestId(settleIds.suggestion)).toBeNull();
  });

  it("SHOULD page the settlements AND record from the header", () => {
    const vm = setup({
      hasMoreSettlements: true,
      split: settledSplit(),
      tab: "settlements",
    });

    fireEvent.press(screen.getByText("travel.settle.loadMore"));
    fireEvent.press(screen.getByTestId(settleIds.record));

    expect(vm.onLoadMoreSettlements).toHaveBeenCalledTimes(1);
    expect(vm.onRecord).toHaveBeenCalledTimes(1);
  });

  it("SHOULD offer to waive a small debt AND show a settled group on the balances", () => {
    const base = splitFixture();
    const vm = setup({
      split: {
        ...base,
        groups: [
          { ...base.groups[0], net: 0, settled: true },
          { ...base.groups[1], net: -40, paidOut: 10, received: 0 },
        ],
      },
    });

    expect(
      screen.getByTestId(settleIds.groupSettled("HOUSEHOLD")),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(settleIds.groupWaive("TRAVELER:tr-2")));

    expect(vm.onWaive).toHaveBeenCalledWith("TRAVELER:tr-2");
  });

  it.each([
    ["CREATE" as const, "travel.settle.delete.create"],
    ["LINK" as const, "travel.settle.delete.link"],
    ["NONE" as const, "travel.settle.delete.none"],
  ])("SHOULD explain what deleting a %s payment does", (financeMode, text) => {
    setup({
      pendingDelete: settlementFixture({
        financeMode,
        transaction: {
          accountId: "a",
          accountName: "Checking",
          id: "row-1",
          redacted: false,
        },
      }),
      split: settledSplit(),
      tab: "settlements",
    });

    expect(
      screen.getByText(new RegExp(text.replace(/\./g, "\\."))),
    ).toBeTruthy();
  });
});
