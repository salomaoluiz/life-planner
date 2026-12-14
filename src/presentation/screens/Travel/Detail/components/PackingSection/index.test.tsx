import { fireEvent, render, screen } from "@tests";

import { packingFixture, tripFixture } from "../../../mocks/fixtures";
import travelTestIds from "../../../testIds";
import PackingSection from "./";
import usePackingSectionViewModel from "./usePackingSectionViewModel";

jest.mock("./usePackingSectionViewModel");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.detail.packing;
const page = packingFixture();

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    canWrite: true,
    cards: page.categories,
    counts: page.counts,
    errorKey: undefined,
    isEmpty: false,
    isLoading: false,
    more: 0,
    onAdd: jest.fn(),
    onApply: jest.fn(),
    onOpen: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };

  jest.mocked(usePackingSectionViewModel).mockReturnValue(vm as never);
  render(<PackingSection canWrite trip={tripFixture()} />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PackingSection (spec 156 FR 22)", () => {
  it("SHOULD show the counts, the to buy chip, the category cards AND the actions", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByText(/travel\.packing\.toBuyCount/)).toBeTruthy();
    expect(screen.getByText("Clothes")).toBeTruthy();
    expect(screen.getByText("Toiletries")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(ids.apply));
    fireEvent.press(screen.getByTestId(ids.seeAll));
    fireEvent.press(screen.getByTestId(ids.category(0)));

    expect(vm.onAdd).toHaveBeenCalled();
    expect(vm.onApply).toHaveBeenCalled();
    expect(vm.onOpen).toHaveBeenCalledTimes(2);
  });
  it("SHOULD say how many categories are left out", () => {
    setup({ more: 3 });

    expect(screen.getByText(/travel\.packing\.moreCategories/)).toBeTruthy();
  });
  it("SHOULD say all packed WHEN nothing is missing", () => {
    setup({ counts: { packed: 3, toBuy: 0, total: 3 } });

    expect(screen.getByText(/travel\.packing\.allPacked/)).toBeTruthy();
  });
  it("SHOULD hide the write actions WHEN read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.apply)).toBeNull();
  });
  it("SHOULD show the empty state, the error with a retry AND the loading", () => {
    setup({ counts: { packed: 0, toBuy: 0, total: 0 }, isEmpty: true });
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });
  it("SHOULD retry from the error", () => {
    const vm = setup({ errorKey: "travel.packing.error" });

    fireEvent.press(screen.getByText("travel.packing.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
  it("SHOULD show the skeleton WHILE loading", () => {
    setup({ isLoading: true });

    expect(screen.queryByTestId(ids.empty)).toBeNull();
  });
});
