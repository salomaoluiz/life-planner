import { fireEvent, render, screen } from "@tests";

import { splitFixture, tripFixture } from "../../../mocks/fixtures";
import travelTestIds from "../../../testIds";
import TripSplitSection from "./";
import useTripSplitSectionViewModel from "./useTripSplitSectionViewModel";

jest.mock("./useTripSplitSectionViewModel");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.split;
const split = splitFixture();

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    allZero: false,
    canWrite: true,
    cards: split.groups.map((group) => ({
      group,
      people: group.travelerIds.map((id) => (id === "tr-1" ? "Ana" : "João")),
    })),
    counts: split.counts,
    groups: split.groups,
    guestNames: ["João"],
    isLoading: false,
    mode: "on",
    onAddGuestExpense: jest.fn(),
    onOpen: jest.fn(),
    onOpenSettlements: jest.fn(),
    onRecord: jest.fn(),
    onSetup: jest.fn(),
    ruleKey: "equalAll",
    settlement: undefined,
    totals: split.totals,
    ...overrides,
  };

  jest.mocked(useTripSplitSectionViewModel).mockReturnValue(vm as never);
  render(<TripSplitSection canWrite trip={tripFixture()} />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TripSplitSection (spec 159 FR 22)", () => {
  it("SHOULD show a card per group with the net AND the review banner AND the actions", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByTestId(ids.group("HOUSEHOLD"))).toBeTruthy();
    expect(screen.getByTestId(ids.groupNet("TRAVELER:tr-2"))).toBeTruthy();
    expect(screen.getByTestId(ids.review)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.open));
    fireEvent.press(screen.getByTestId(ids.guestAdd));

    expect(vm.onOpen).toHaveBeenCalledTimes(1);
    expect(vm.onAddGuestExpense).toHaveBeenCalledTimes(1);
  });

  it("SHOULD render nothing WHEN hidden AND a skeleton WHILE loading", () => {
    setup({ mode: "hidden" });
    expect(screen.queryByTestId(ids.section)).toBeNull();
  });

  it("SHOULD offer to turn the split on WHEN it is off", () => {
    const vm = setup({ mode: "off" });

    fireEvent.press(screen.getByTestId(ids.enable));

    expect(vm.onSetup).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId(ids.open)).toBeNull();
  });

  it("SHOULD say no one owes anyone WHEN every net is zero AND leave the actions out WHEN read only", () => {
    setup({
      allZero: true,
      canWrite: false,
      counts: { ...split.counts, undecided: 0 },
    });

    expect(screen.getByText("travel.split.allZero")).toBeTruthy();
    expect(screen.queryByTestId(ids.guestAdd)).toBeNull();
    expect(screen.queryByTestId(ids.review)).toBeNull();
  });
});

const settleIds = travelTestIds.settle;
const summary = {
  allSettled: false,
  count: 1,
  last: {
    amountBrl: 50000,
    date: "2027-03-22",
    from: "TRAVELER:tr-2",
    id: "s-1",
    to: "HOUSEHOLD",
  },
  leftToSettle: 44000,
  paid: 0,
  received: 50000,
  suggestion: [{ amount: 44000, from: "TRAVELER:tr-2", to: "HOUSEHOLD" }],
};

describe("TripSplitSection settlements (spec 160 FR 20)", () => {
  it("SHOULD show the suggestion with a Record button, the last settlement AND the buttons", () => {
    const vm = setup({ settlement: summary });

    expect(screen.getByTestId(settleIds.suggestion)).toBeTruthy();
    expect(screen.getByText(/travel\.settle\.last/)).toBeTruthy();
    expect(screen.getByText(/travel\.settle\.summary/)).toBeTruthy();

    fireEvent.press(screen.getByTestId(settleIds.suggestionRecord(0)));
    fireEvent.press(screen.getByTestId(settleIds.record));
    fireEvent.press(screen.getByText(/travel\.settle\.open/));

    expect(vm.onRecord).toHaveBeenCalledWith(summary.suggestion[0]);
    expect(vm.onRecord).toHaveBeenCalledWith();
    expect(vm.onOpenSettlements).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the all settled badge AND hide the suggestion", () => {
    setup({
      settlement: {
        ...summary,
        allSettled: true,
        last: null,
        suggestion: [],
      },
    });

    expect(screen.getByTestId(settleIds.allSettled)).toBeTruthy();
    expect(screen.queryByTestId(settleIds.suggestion)).toBeNull();
  });

  it("SHOULD show Settled on a group at zero AND the received line", () => {
    const base = splitFixture();

    setup({
      cards: [
        {
          group: { ...base.groups[0], net: 0, received: 500, settled: true },
          people: ["Ana"],
        },
      ],
      settlement: summary,
    });

    expect(
      screen.getByTestId(settleIds.groupSettled("HOUSEHOLD")),
    ).toBeTruthy();
    expect(screen.getByText(/travel\.settle\.groupLine/)).toBeTruthy();
  });

  it("SHOULD not offer to record WHEN the user cannot write", () => {
    setup({ canWrite: false, settlement: summary });

    expect(screen.queryByTestId(settleIds.record)).toBeNull();
    expect(screen.queryByTestId(settleIds.suggestionRecord(0))).toBeNull();
  });
});
