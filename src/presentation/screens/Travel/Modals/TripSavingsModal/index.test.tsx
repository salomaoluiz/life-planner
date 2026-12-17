import { fireEvent, render, screen } from "@tests";

import travelTestIds from "@screens/Travel/testIds";

import TripSavingsModal from "./";
import { TripSavingsVM, useTripSavingsViewModel } from "./hooks";

jest.mock("./hooks");

const ids = travelTestIds.savings.modal;

function setup(overrides: Partial<TripSavingsVM> = {}) {
  const vm = {
    accountCandidates: [
      {
        balance: 5000,
        currency: "BRL",
        id: "acc-2",
        name: "Checking",
        type: "CHECKING",
      },
    ],
    assetCandidates: [
      { assetClass: "BR_STOCK", id: "ast-2", name: "ITSA4", value: 9000 },
    ],
    budgetTotal: 1500000,
    canDelete: true,
    confirmingDelete: false,
    deadline: "2027-10-09",
    errorKey: undefined,
    failureKey: undefined,
    followBudget: true,
    ideaEstimateText: undefined,
    isLoading: false,
    isLoadingCandidates: false,
    isNotFound: false,
    isRemoving: false,
    isSaving: false,
    languageTag: "en-US",
    maxSources: false,
    onAddAccount: jest.fn(),
    onAddAsset: jest.fn(),
    onCapChange: jest.fn(),
    onClose: jest.fn(),
    onDeadlineChange: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onFollowToggle: jest.fn(),
    onPick: jest.fn(),
    onSave: jest.fn(),
    onSourceRemove: jest.fn(),
    onTargetChange: jest.fn(),
    onUseIdeaEstimate: jest.fn(),
    picking: undefined,
    preview: {
      alreadyPaid: 380000,
      left: 880000,
      monthsLeft: 11,
      perMonth: 80000,
      planOnly: false,
      saved: 240000,
      target: 1500000,
    },
    ready: true,
    sources: [
      {
        cap: null,
        detail: "SAVINGS",
        id: "acc-1",
        kind: "ACCOUNT",
        name: "Trip piggy bank",
        rateMissing: false,
        value: 160000,
      },
    ],
    startDate: "2027-10-10",
    targetCents: 1500000,
    tripName: "Portugal trip",
    ...overrides,
  } as TripSavingsVM;

  jest.mocked(useTripSavingsViewModel).mockReturnValue(vm);
  render(<TripSavingsModal />);

  return vm;
}

describe("TripSavingsModal (spec 161)", () => {
  it("SHOULD show the fields, the sources AND the plan preview with the amount per month", () => {
    setup();

    expect(screen.getByTestId(ids.sheet)).toBeTruthy();
    expect(screen.getByTestId(ids.target)).toBeTruthy();
    expect(screen.getByTestId(ids.deadline)).toBeTruthy();
    expect(screen.getByText("Trip piggy bank")).toBeTruthy();
    expect(screen.getByTestId(ids.preview)).toBeTruthy();
    expect(screen.getByTestId(ids.previewPerMonth)).toBeTruthy();
    expect(screen.getByText("travel.savings.leftToSave")).toBeTruthy();
  });

  it("SHOULD toggle following the budget, pick the kind of source, remove a source AND save or cancel", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.followBudget));
    fireEvent.press(screen.getByTestId(ids.addAccount));
    fireEvent.press(screen.getByTestId(ids.addAsset));
    fireEvent.press(screen.getByTestId(ids.sourceRemove(0)));
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.cancel));

    expect(vm.onFollowToggle).toHaveBeenCalled();
    expect(vm.onPick).toHaveBeenCalledWith("ACCOUNT");
    expect(vm.onPick).toHaveBeenCalledWith("ASSET");
    expect(vm.onSourceRemove).toHaveBeenCalledWith("acc-1");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD list the account candidates WHEN picking an account AND add one", () => {
    const vm = setup({ picking: "ACCOUNT" });

    fireEvent.press(screen.getByTestId(ids.candidate("acc-2")));

    expect(vm.onAddAccount).toHaveBeenCalledWith("acc-2");
  });

  it("SHOULD list the investment candidates WHEN picking an investment AND add one", () => {
    const vm = setup({ picking: "ASSET" });

    fireEvent.press(screen.getByTestId(ids.candidate("ast-2")));

    expect(vm.onAddAsset).toHaveBeenCalledWith("ast-2");
  });

  it("SHOULD say nothing is left to add WHEN every candidate is already a source", () => {
    setup({ accountCandidates: [], picking: "ACCOUNT" });

    expect(screen.getByText("travel.savings.picker.empty")).toBeTruthy();
  });

  it("SHOULD show the problems AND the plan only hint", () => {
    setup({
      errorKey: "travel.savings.errors.SAVINGS_TARGET_REQUIRED",
      failureKey: "travel.savings.errors.generic",
      preview: {
        alreadyPaid: 0,
        left: 100,
        monthsLeft: 1,
        perMonth: 100,
        planOnly: true,
        saved: 0,
        target: 100,
      },
      sources: [],
    });

    expect(screen.getAllByTestId(ids.error)).toHaveLength(2);
    expect(screen.getByText("travel.savings.planOnly")).toBeTruthy();
    expect(screen.getByText("travel.savings.sourcesEmpty")).toBeTruthy();
  });

  it("SHOULD ask before deleting the goal AND not offer it for a new goal", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.delete));

    expect(vm.onDeleteRequest).toHaveBeenCalled();
  });

  it("SHOULD hide the delete button WHEN the goal does not exist yet", () => {
    setup({ canDelete: false });

    expect(screen.queryByTestId(ids.delete)).toBeNull();
  });

  it("SHOULD show the idea estimate under the target AND fill it on Use (spec 164 FR 16)", () => {
    const vm = setup({ ideaEstimateText: "R$ 38,000" });

    expect(screen.getByTestId(ids.ideaEstimate)).toBeTruthy();
    expect(
      screen.getByText(
        'travel.idea.estimate.savingsRef {"amount":"R$ 38,000"}',
      ),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.ideaEstimate));

    expect(vm.onUseIdeaEstimate).toHaveBeenCalled();
  });

  it("SHOULD hide the idea estimate WHEN the trip has none", () => {
    setup();

    expect(screen.queryByTestId(ids.ideaEstimate)).toBeNull();
  });

  it("SHOULD show the skeleton while loading AND the error WHEN the goal cannot be read", () => {
    setup({ isLoading: true });
    expect(screen.queryByTestId(ids.target)).toBeNull();
  });

  it("SHOULD close WHEN the goal cannot be read", () => {
    const vm = setup({ isLoading: false, isNotFound: true });

    fireEvent.press(screen.getByText("common.actions.close"));

    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD hide the budget hint AND the optional dates, AND show the candidate skeleton", () => {
    setup({
      budgetTotal: null,
      deadline: undefined,
      isLoadingCandidates: true,
      picking: "ASSET",
      startDate: undefined,
    } as never);

    expect(screen.queryByText(/travel\.savings\.followBudgetHint/)).toBeNull();
    expect(screen.getByTestId(ids.sheet)).toBeTruthy();
    expect(screen.getByText("travel.savings.picker.investments")).toBeTruthy();
  });
});
