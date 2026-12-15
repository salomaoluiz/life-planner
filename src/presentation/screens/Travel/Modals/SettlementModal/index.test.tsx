import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import SettlementModal from "./";
import { useSettlementViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.settle;

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    accountId: "a-1",
    accountOptions: [{ label: "Checking", value: "a-1" }],
    amount: 44000,
    candidateId: "",
    candidates: [],
    candidatesLoading: false,
    canSave: true,
    currencies: ["BRL"],
    currency: "BRL",
    date: "2027-03-24",
    direction: "IN",
    editingRate: false,
    effectiveMode: "CREATE",
    failed: false,
    fromKey: "GROUP:g",
    groupOptions: [
      { label: "Ana e Pedro", value: "GROUP:g" },
      { label: "Us", value: "HOUSEHOLD" },
    ],
    isEditing: false,
    isLoading: false,
    labelOf: (key: string) => key,
    lines: [
      { after: 0, before: -44000, key: "GROUP:g" },
      { after: 89000, before: 133000, key: "HOUSEHOLD" },
    ],
    manualRate: undefined,
    modes: ["CREATE", "LINK", "NONE"],
    note: "",
    onAccount: jest.fn(),
    onAmount: jest.fn(),
    onCandidate: jest.fn(),
    onClose: jest.fn(),
    onCurrency: jest.fn(),
    onDate: jest.fn(),
    onEditRate: jest.fn(),
    onFrom: jest.fn(),
    onManualRate: jest.fn(),
    onMode: jest.fn(),
    onNote: jest.fn(),
    onSave: jest.fn(),
    onTo: jest.fn(),
    onWaived: jest.fn(),
    overpaid: 0,
    rate: undefined,
    rateMissing: false,
    saving: false,
    toKey: "HOUSEHOLD",
    waived: false,
    ...overrides,
  };

  jest.mocked(useSettlementViewModel).mockReturnValue(vm as never);
  render(<SettlementModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("SettlementModal (spec 160 section 8)", () => {
  it("SHOULD show the effect AND the account, and save", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.modalEffect)).toBeTruthy();
    expect(screen.getByText(/travel\.settle\.settled/)).toBeTruthy();
    expect(screen.getByTestId(ids.modalAccount)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.modalSave));

    expect(vm.onSave).toHaveBeenCalledTimes(1);
  });

  it("SHOULD warn WHEN there is nothing to choose AND the payment goes beyond the debt", () => {
    setup({ accountOptions: [], overpaid: 6000 });

    expect(screen.getByText("travel.settle.finance.noAccounts")).toBeTruthy();
    expect(screen.getByText(/travel\.settle\.overpaid/)).toBeTruthy();
  });

  it("SHOULD list the candidates WHEN linking, with the empty hint", () => {
    const vm = setup({
      candidates: [
        {
          accountId: "a-1",
          categoryId: "c",
          date: "2027-03-24",
          description: "Pix",
          id: "row-1",
          value: 44000,
        },
      ],
      effectiveMode: "LINK",
    });

    expect(screen.queryByTestId(ids.modalAmount)).toBeNull();

    fireEvent.press(screen.getByTestId(`${ids.modalCandidate}-row-1`));

    expect(vm.onCandidate).toHaveBeenCalledWith("row-1");
  });

  it("SHOULD say there is no transaction to link", () => {
    setup({ candidates: [], effectiveMode: "LINK" });

    expect(screen.getByText("travel.settle.finance.noCandidates")).toBeTruthy();
  });

  it("SHOULD show the rate line AND the failure WHEN the currency is not BRL", () => {
    const vm = setup({
      currencies: ["BRL", "USD"],
      currency: "USD",
      editingRate: true,
      failed: true,
      rate: { rate: "5.6", source: "AWESOMEAPI" },
    });

    expect(screen.getByText(/travel\.settle\.rate/)).toBeTruthy();
    expect(screen.getByText("travel.settle.failed")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.modalRateEdit));

    expect(vm.onEditRate).toHaveBeenCalledTimes(1);
  });

  it("SHOULD hide the waive toggle WHEN editing AND explain a missing rate", () => {
    setup({
      currency: "USD",
      effectiveMode: "NONE",
      isEditing: true,
      modes: ["NONE"],
      rateMissing: true,
    });

    expect(screen.queryByTestId(ids.modalKindWaived)).toBeNull();
    expect(screen.getByText("travel.split.guest.rateMissing")).toBeTruthy();
    expect(screen.getByText("travel.settle.edit")).toBeTruthy();
  });

  it("SHOULD toggle the waive checkbox", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.modalKindWaived));

    expect(vm.onWaived).toHaveBeenCalledTimes(1);
  });
});
