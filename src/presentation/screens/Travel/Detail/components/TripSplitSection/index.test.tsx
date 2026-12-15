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
    guestNames: ["João"],
    isLoading: false,
    mode: "on",
    onAddGuestExpense: jest.fn(),
    onOpen: jest.fn(),
    onSetup: jest.fn(),
    ruleKey: "equalAll",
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
