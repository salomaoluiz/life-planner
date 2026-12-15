import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import GuestExpenseModal from "./";
import { useGuestExpenseViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.split;
const travelers = [
  { formerMember: false, id: "tr-1", kind: "MEMBER", name: "Ana" },
  { formerMember: false, id: "tr-2", kind: "GUEST", name: "João" },
];

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    amount: 1000,
    canSave: true,
    checked: ["tr-1"],
    currencies: ["BRL"],
    currency: "BRL",
    date: "2027-04-13",
    description: "Tour",
    editingRate: false,
    failed: false,
    guests: [travelers[1]],
    isEditing: false,
    isLoading: false,
    manualRate: undefined,
    onAmount: jest.fn(),
    onClose: jest.fn(),
    onCurrency: jest.fn(),
    onDate: jest.fn(),
    onDelete: jest.fn(),
    onDescription: jest.fn(),
    onEditRate: jest.fn(),
    onManualRate: jest.fn(),
    onPayer: jest.fn(),
    onSave: jest.fn(),
    onToggle: jest.fn(),
    payerId: "tr-2",
    rate: undefined,
    rateMissing: false,
    saving: false,
    travelers,
    ...overrides,
  };

  jest.mocked(useGuestExpenseViewModel).mockReturnValue(vm as never);
  render(<GuestExpenseModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("GuestExpenseModal (spec 159 section 8)", () => {
  it("SHOULD show the participants AND save", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.sharePerson("tr-2")));
    fireEvent.press(screen.getByTestId(ids.guestSave));

    expect(vm.onToggle).toHaveBeenCalledWith("tr-2");
    expect(vm.onSave).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId(ids.guestDelete)).toBeNull();
    expect(screen.queryByTestId(ids.guestRateEdit)).toBeNull();
  });

  it("SHOULD show the rate line AND let the user edit it WHEN the currency is not BRL", () => {
    const vm = setup({
      currencies: ["BRL", "EUR"],
      currency: "EUR",
      editingRate: true,
      rate: { rate: "6.1", source: "AWESOMEAPI" },
    });

    expect(screen.getByText(/travel\.split\.guest\.rate\b/)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.guestRateEdit));

    expect(vm.onEditRate).toHaveBeenCalledTimes(1);
  });

  it("SHOULD warn WHEN there is no rate AND show delete WHEN editing AND a failure", () => {
    const vm = setup({
      currency: "EUR",
      failed: true,
      isEditing: true,
      rateMissing: true,
    });

    expect(screen.getByText("travel.split.guest.rateMissing")).toBeTruthy();
    expect(screen.getByText("travel.split.unavailable")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.guestDelete));

    expect(vm.onDelete).toHaveBeenCalledTimes(1);
  });
});
