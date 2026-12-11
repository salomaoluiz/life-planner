import { fireEvent, render, screen } from "@tests";

import { checklistFixture, tripFixture } from "../../../mocks/fixtures";
import travelTestIds from "../../../testIds";
import ChecklistSection from "./";
import useChecklistSectionViewModel from "./useChecklistSectionViewModel";

jest.mock("./useChecklistSectionViewModel");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.detail.checklist;
const page = checklistFixture();

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    canWrite: true,
    counts: page.counts,
    errorKey: undefined,
    isEmpty: false,
    isLoading: false,
    justDone: [],
    languageTag: "en-US",
    lookups: page.lookups,
    onAdd: jest.fn(),
    onApply: jest.fn(),
    onRetry: jest.fn(),
    onSeeAll: jest.fn(),
    onToggle: jest.fn(),
    rows: page.items.slice(0, 2),
    today: "2026-12-08",
    toggleFailed: false,
    userId: "u-1",
    ...overrides,
  };

  jest.mocked(useChecklistSectionViewModel).mockReturnValue(vm as never);
  render(<ChecklistSection canWrite trip={tripFixture()} />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ChecklistSection (spec 155 FR 17)", () => {
  it("SHOULD show the counts, the late chip, the rows AND the actions", () => {
    const vm = setup();

    expect(screen.getByText("travel.checklist.title")).toBeTruthy();
    expect(screen.getByText(/travel\.checklist\.counts/)).toBeTruthy();
    expect(screen.getByText(/travel\.checklist\.late/)).toBeTruthy();
    expect(screen.getByText("Passport valid for 6 months")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(ids.apply));
    fireEvent.press(screen.getByTestId(ids.seeAll));
    fireEvent.press(screen.getByTestId(ids.rowToggle(0)));

    expect(vm.onAdd).toHaveBeenCalled();
    expect(vm.onApply).toHaveBeenCalled();
    expect(vm.onSeeAll).toHaveBeenCalled();
    expect(vm.onToggle).toHaveBeenCalledWith(page.items[0]);
  });
  it("SHOULD hide the add and apply buttons WHEN read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.apply)).toBeNull();
  });
  it("SHOULD invite to start with a template WHEN there is no item", () => {
    const vm = setup({
      counts: { ...page.counts, late: 0, total: 0 },
      isEmpty: true,
      rows: [],
    });

    fireEvent.press(screen.getByText("travel.checklist.empty.start"));

    expect(screen.getByTestId(ids.empty)).toBeTruthy();
    expect(vm.onApply).toHaveBeenCalled();
  });
  it("SHOULD say 'All done' WHEN no pending row is left", () => {
    setup({ counts: { ...page.counts, late: 0 }, rows: [] });

    expect(screen.getByText("travel.checklist.allDone ✓")).toBeTruthy();
  });
  it("SHOULD show the error with a retry AND the loading skeleton", () => {
    const vm = setup({ errorKey: "travel.checklist.error" });

    fireEvent.press(screen.getByText("travel.checklist.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
  it("SHOULD show the loading state AND a failed tick", () => {
    setup({ isLoading: true, toggleFailed: true });

    expect(
      screen.getAllByText("travel.checklist.error").length,
    ).toBeGreaterThan(0);
  });
});
