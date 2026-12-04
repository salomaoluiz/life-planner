import { fireEvent, hasText, render, screen } from "@tests";

import * as theme from "@presentation/theme";
import { makeHistory } from "@screens/Investment/Matrix/mocks/fixtures";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import MatrixHistory from "./";
import { MatrixHistoryVM, useMatrixHistoryViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(overrides: Partial<MatrixHistoryVM> = {}) {
  const data = makeHistory();
  const vm: MatrixHistoryVM = {
    changedOnly: false,
    columns: data.columns,
    data,
    groupId: undefined,
    groups: [
      {
        id: "group-1",
        kind: "WEIGHTED",
        linked: true,
        name: "Fundamental analysis",
        weight: 2,
      },
    ],
    hasNewer: false,
    hasOlder: true,
    index: 0,
    isError: false,
    isLoading: false,
    onBack: jest.fn(),
    onChangedOnly: jest.fn(),
    onGroupChange: jest.fn(),
    onIndexChange: jest.fn(),
    onNewer: jest.fn(),
    onOlder: jest.fn(),
    onRetry: jest.fn(),
    rows: data.rows,
    totalReviews: 7,
    ...overrides,
  };

  jest.mocked(useMatrixHistoryViewModel).mockReturnValue(vm);

  return { vm, ...render(<MatrixHistory />) };
}

describe("MatrixHistory", () => {
  beforeEach(() => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
  });

  it("SHOULD show the grid with the dates, the answers, the old wording AND the paging", () => {
    const { vm } = setup();

    expect(screen.getByTestId(matrixTestIds.history.root)).toBeOnTheScreen();
    expect(hasText("Profit every year?")).toBe(true);
    expect(hasText("Old wording")).toBe(true);
    expect(hasText("investment.matrix.history.latest")).toBe(true);
    expect(hasText("0 · investment.matrix.failed")).toBe(true);

    fireEvent.press(screen.getByTestId(matrixTestIds.history.next));
    fireEvent.press(screen.getByTestId(matrixTestIds.history.changedOnly));
    fireEvent.press(screen.getByText("investment.detail.back"));

    expect(vm.onOlder).toHaveBeenCalled();
    expect(vm.onChangedOnly).toHaveBeenCalled();
    expect(vm.onBack).toHaveBeenCalled();
  });

  it("SHOULD go back to the newer page WHEN there is one", () => {
    const { vm } = setup({ hasNewer: true });

    fireEvent.press(screen.getByTestId(matrixTestIds.history.previous));

    expect(vm.onNewer).toHaveBeenCalled();
  });

  it("SHOULD show one review at a time on a phone with arrows", () => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");

    const { vm } = setup({ index: 0 });

    expect(
      screen.getByText(/investment.matrix.history.position/),
    ).toBeOnTheScreen();
    expect(hasText("Good quarter")).toBe(true);

    fireEvent.press(
      screen.getAllByText("investment.matrix.history.older")[0] as never,
    );
    expect(vm.onIndexChange).toHaveBeenCalledWith(1);
  });

  it("SHOULD show the error with a retry AND the loading", () => {
    const { unmount, vm } = setup({ data: undefined, isError: true });

    fireEvent.press(
      screen.getAllByText("investment.reviews.retry")[0] as never,
    );
    expect(vm.onRetry).toHaveBeenCalled();
    unmount();

    setup({ data: undefined, isLoading: true });
    expect(screen.getByTestId(matrixTestIds.history.root)).toBeOnTheScreen();
  });
});
