import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import SplitSetupModal from "./";
import { useSplitSetupViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.split;

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    enabled: true,
    failed: false,
    free: [{ id: "tr-3", name: "Bia" }],
    groups: [{ id: "g-1", name: "Ana e Pedro", travelerIds: ["tr-2"] }],
    isLoading: false,
    nameOf: (id: string) => id,
    onClose: jest.fn(),
    onJoin: jest.fn(),
    onPick: jest.fn(),
    onRule: jest.fn(),
    onSave: jest.fn(),
    onSeparate: jest.fn(),
    onTurnOff: jest.fn(),
    picked: [],
    rule: "EQUAL_ALL",
    saving: false,
    ...overrides,
  };

  jest.mocked(useSplitSetupViewModel).mockReturnValue(vm as never);
  render(<SplitSetupModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("SplitSetupModal (spec 159 section 8)", () => {
  it("SHOULD show the rule, the groups AND save", () => {
    const vm = setup();

    expect(screen.getByText("Ana e Pedro")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.setupSave));
    fireEvent.press(screen.getByTestId(ids.setupSeparate));

    expect(vm.onSave).toHaveBeenCalledTimes(1);
    expect(vm.onSeparate).toHaveBeenCalledWith(0);
  });

  it("SHOULD offer to join WHEN two guests are free AND show a failure", () => {
    const vm = setup({
      failed: true,
      free: [
        { id: "tr-3", name: "Bia" },
        { id: "tr-4", name: "Caio" },
      ],
      picked: ["tr-3", "tr-4"],
    });

    fireEvent.press(screen.getByTestId(ids.setupJoin));

    expect(vm.onJoin).toHaveBeenCalledTimes(1);
    expect(screen.getByText("travel.split.unavailable")).toBeTruthy();
  });
});
