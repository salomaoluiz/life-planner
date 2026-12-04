import { fireEvent, render, screen } from "@tests";

import { candidatesPageFixture } from "../../mocks/fixtures";
import BringExistingModal from "./";
import { BringExistingVM, useBringExistingViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<BringExistingVM> = {}) {
  const vm = vmOf(overrides);

  jest.mocked(useBringExistingViewModel).mockReturnValue(vm);
  render(<BringExistingModal />);

  return vm;
}

function vmOf(overrides: Partial<BringExistingVM> = {}) {
  const page = candidatesPageFixture();

  return {
    count: 2,
    errorKey: undefined,
    from: undefined,
    hasMore: false,
    isEmpty: false,
    isFamilyTrip: true,
    isLoading: false,
    isLoadingMore: false,
    isSubmitting: false,
    onClose: jest.fn(),
    onFromChange: jest.fn(),
    onLoadMore: jest.fn(),
    onRetry: jest.fn(),
    onSearchChange: jest.fn(),
    onSourceChange: jest.fn(),
    onSubmit: jest.fn(),
    onToChange: jest.fn(),
    onToggle: jest.fn(),
    rows: page.items.slice(0, 2).map((candidate, index) => ({
      candidate,
      checked: index === 0,
      currency: candidate.currency,
      dateLabel: "Jan 10, 2027",
      detailKey: index === 0 ? "travel.bring.installments" : undefined,
      detailParams: { count: 10 },
      key: `${candidate.groupType}:${candidate.groupId}`,
      sourceName: candidate.sourceName,
    })),
    search: "",
    selectedCount: 1,
    source: "ALL",
    to: undefined,
    tripName: "Portugal trip",
    ...overrides,
  } as unknown as BringExistingVM;
}

beforeEach(() => jest.clearAllMocks());

describe("BringExistingModal (spec 144)", () => {
  it("SHOULD show the filters, the candidates AND the primary button with the count", () => {
    const vm = setup();

    expect(screen.getByTestId("travel.bring.sheet")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.bring.search")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.bring.source-ALL")).toBeOnTheScreen();
    expect(screen.getAllByTestId("travel.bring.item")).toHaveLength(2);
    expect(screen.getByText(/travel\.bring\.submit/)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.bring.submit"));
    fireEvent.press(screen.getByTestId("travel.bring.cancel"));

    expect(vm.onSubmit).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD toggle a row, type a search AND pick a source", () => {
    const vm = setup();

    fireEvent.press(screen.getAllByTestId("travel.bring.item")[1]);
    fireEvent.changeText(screen.getByTestId("travel.bring.search"), "trem");
    fireEvent.press(screen.getByTestId("travel.bring.source-FAMILY"));

    expect(vm.onToggle).toHaveBeenCalledWith("SINGLE:g2");
    expect(vm.onSearchChange).toHaveBeenCalledWith("trem");
    expect(vm.onSourceChange).toHaveBeenCalledWith("FAMILY");
  });

  it("SHOULD hide the source filter on a personal trip AND disable the button without a selection", () => {
    setup({ isFamilyTrip: false, selectedCount: 0 } as never);

    expect(screen.queryByTestId("travel.bring.source-ALL")).toBeNull();
    expect(screen.getByTestId("travel.bring.submit")).toBeDisabled();
  });

  it("SHOULD say empty, failed AND loading", () => {
    setup({ isEmpty: true, rows: [] } as never);
    expect(screen.getByTestId("travel.bring.empty")).toBeOnTheScreen();
    screen.unmount();

    const failed = setup({ errorKey: "travel.bring.error", rows: [] } as never);

    fireEvent.press(screen.getByText("common.actions.tryAgain"));
    expect(failed.onRetry).toHaveBeenCalled();
    screen.unmount();

    setup({ isLoading: true, rows: [] } as never);
    expect(screen.queryByTestId("travel.bring.item")).toBeNull();
  });

  it("SHOULD load more candidates", () => {
    const vm = setup({ hasMore: true });

    fireEvent.press(screen.getByTestId("travel.bring.load-more"));

    expect(vm.onLoadMore).toHaveBeenCalled();
  });
});
