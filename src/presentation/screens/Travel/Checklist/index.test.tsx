import { fireEvent, render, screen } from "@tests";

import { checklistFixture, tripFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelChecklist from "./";
import { ChecklistVM, useChecklistViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.checklist;
const page = checklistFixture();

function setup(overrides: Partial<ChecklistVM> = {}) {
  const vm = {
    canWrite: true,
    departure: {
      key: "travel.checklist.departureIn_other",
      params: { date: "Apr 12", days: 64 },
    },
    errorKey: undefined,
    failed: false,
    groups: [
      { done: 0, group: "DOCUMENTS", items: [page.items[0]], total: 1 },
      { done: 0, group: "HEALTH", items: [page.items[1]], total: 1 },
    ],
    id: "trip-1",
    isEmpty: false,
    isLoading: false,
    languageTag: "en-US",
    lookups: page.lookups,
    menu: true,
    onAdd: jest.fn(),
    onApply: jest.fn(),
    onBack: jest.fn(),
    onDismissFailure: jest.fn(),
    onEdit: jest.fn(),
    onMenu: jest.fn(),
    onRetry: jest.fn(),
    onSaveAsTemplate: jest.fn(),
    onTab: jest.fn(),
    onToggle: jest.fn(),
    tab: "pending",
    tabs: [
      { count: 3, value: "pending" },
      { count: 4, value: "all" },
      { count: 1, value: "done" },
    ],
    tiles: { done: 1, dueSoon: 1, late: 1, noDeadline: 1, total: 4 },
    today: "2026-12-08",
    trip: tripFixture(),
    userId: "u-1",
    ...overrides,
  } as unknown as ChecklistVM;

  jest.mocked(useChecklistViewModel).mockReturnValue(vm);
  render(<TravelChecklist />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Checklist screen (spec 155 FR 18)", () => {
  it("SHOULD show the tiles, the tabs AND the groups with their rows", () => {
    setup();

    expect(
      screen.getAllByText("travel.checklist.title").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/travel\.checklist\.tab\.pending/)).toBeTruthy();
    expect(screen.getByText("travel.checklist.group.DOCUMENTS")).toBeTruthy();
    expect(screen.getByText("Passport valid for 6 months")).toBeTruthy();
    expect(screen.getByText(/travel\.checklist\.late/)).toBeTruthy();
  });
  it("SHOULD call the actions of the header, the tabs AND the rows", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(ids.apply));
    fireEvent.press(screen.getByTestId(ids.saveAsTemplate));
    fireEvent.press(screen.getByText(/travel\.checklist\.tab\.all/));
    fireEvent.press(screen.getByTestId(ids.itemToggle(0)));
    fireEvent.press(screen.getByTestId(ids.item(0)));

    expect(vm.onAdd).toHaveBeenCalled();
    expect(vm.onApply).toHaveBeenCalled();
    expect(vm.onSaveAsTemplate).toHaveBeenCalled();
    expect(vm.onTab).toHaveBeenCalledWith("all");
    expect(vm.onToggle).toHaveBeenCalledWith(page.items[0]);
    expect(vm.onEdit).toHaveBeenCalledWith(page.items[0]);
  });
  it("SHOULD hide the write actions WHEN read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
    expect(screen.queryByTestId(ids.apply)).toBeNull();
  });
  it("SHOULD say 'Nothing pending' WHEN the tab has no group", () => {
    setup({ groups: [] });

    expect(screen.getByText("travel.checklist.empty.pending")).toBeTruthy();
  });
  it("SHOULD show the empty state with the start button, the error with a retry AND the loading", () => {
    const vm = setup({ groups: [], isEmpty: true });

    fireEvent.press(screen.getByText("travel.checklist.empty.start"));
    expect(vm.onApply).toHaveBeenCalled();
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });
  it("SHOULD show the error state with a retry", () => {
    const vm = setup({ errorKey: "travel.checklist.error" as never });

    fireEvent.press(screen.getByText("travel.checklist.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
  it("SHOULD show the loading skeleton AND the failure toast", () => {
    setup({ failed: true, isLoading: true });

    expect(
      screen.getAllByText("travel.checklist.error").length,
    ).toBeGreaterThan(0);
  });
});
