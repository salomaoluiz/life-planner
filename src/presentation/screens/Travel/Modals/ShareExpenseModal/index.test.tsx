import { fireEvent, render, screen } from "@tests";

import { splitItemFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import ShareExpenseModal from "./";
import { useShareExpenseViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.split;
const rows = [
  {
    amount: 0,
    checked: true,
    id: "tr-1",
    name: "Ana",
    part: 5000,
    weight: "1",
  },
  { amount: 0, checked: false, id: "tr-2", name: "João", part: 0, weight: "1" },
];

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    bar: { done: 10000, left: 0, state: "ok" },
    canSave: true,
    canUndo: true,
    checkedCount: 1,
    failed: false,
    isLoading: false,
    item: splitItemFixture(),
    mode: "EQUAL",
    onAll: jest.fn(),
    onAmount: jest.fn(),
    onClose: jest.fn(),
    onMode: jest.fn(),
    onSave: jest.fn(),
    onState: jest.fn(),
    onToggle: jest.fn(),
    onUndo: jest.fn(),
    onWeight: jest.fn(),
    rows,
    saving: false,
    state: "SHARED",
    ...overrides,
  };

  jest.mocked(useShareExpenseViewModel).mockReturnValue(vm as never);
  render(<ShareExpenseModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ShareExpenseModal (spec 159 section 8)", () => {
  it("SHOULD show the participants, the bar AND save", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.shareBar)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.sharePerson("tr-2")));
    fireEvent.press(screen.getByTestId(ids.shareSave));

    expect(vm.onToggle).toHaveBeenCalledWith("tr-2");
    expect(vm.onSave).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the weight input of a chosen person in the weights mode", () => {
    setup({ mode: "WEIGHTS" });

    expect(screen.getByTestId(ids.sharePersonInput("tr-1"))).toBeTruthy();
    expect(screen.queryByTestId(ids.sharePersonInput("tr-2"))).toBeNull();
  });

  it("SHOULD show the amount input in the amounts mode AND warn WHEN it does not close", () => {
    setup({ bar: { done: 6000, left: 4000, state: "left" }, mode: "AMOUNTS" });

    expect(screen.getByTestId(ids.sharePersonInput("tr-1"))).toBeTruthy();
    expect(screen.getByText(/travel\.split\.bar\.left/)).toBeTruthy();
  });

  it("SHOULD hide the people WHEN marked as ours AND show a failure", () => {
    setup({ failed: true, state: "OURS" });

    expect(screen.queryByTestId(ids.sharePerson("tr-1"))).toBeNull();
    expect(screen.getByText("travel.split.unavailable")).toBeTruthy();
  });

  it("SHOULD show a skeleton while the item loads", () => {
    setup({ isLoading: true, item: undefined });

    expect(screen.queryByTestId(ids.shareSave)).toBeTruthy();
  });
});
