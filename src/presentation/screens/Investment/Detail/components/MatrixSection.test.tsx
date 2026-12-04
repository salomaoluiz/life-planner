import { fireEvent, hasText, render, screen } from "@tests";

import { makeAnalysis } from "@screens/Investment/Matrix/mocks/fixtures";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
import { makeDetail } from "@screens/Investment/mocks/fixtures";

import { MatrixSectionVM, useMatrixSectionViewModel } from "../hooks";
import MatrixSection from "./MatrixSection";

jest.mock("../hooks");

function setup(overrides: Partial<MatrixSectionVM> = {}) {
  const vm: MatrixSectionVM = {
    data: makeAnalysis(),
    hasGroups: true,
    onChooseGroups: jest.fn(),
    onOpenHistory: jest.fn(),
    readOnly: false,
    visible: true,
    ...overrides,
  };

  jest.mocked(useMatrixSectionViewModel).mockReturnValue(vm);

  return { vm, ...render(<MatrixSection asset={makeDetail()} />) };
}

describe("MatrixSection", () => {
  it("SHOULD show the latest score, the evolution AND what changed, then open the history AND the groups", () => {
    const { vm } = setup();

    expect(screen.getByTestId(matrixTestIds.analysis.score)).toBeOnTheScreen();
    expect(hasText("76")).toBe(true);
    expect(hasText("investment.matrix.approved")).toBe(true);
    expect(hasText("60 → 76")).toBe(true);
    expect(
      screen.getByText(/investment.matrix.analysis.changesSince/),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(matrixTestIds.analysis.history));
    fireEvent.press(screen.getByTestId(matrixTestIds.analysis.chooseGroups));

    expect(vm.onOpenHistory).toHaveBeenCalled();
    expect(vm.onChooseGroups).toHaveBeenCalled();
  });

  it("SHOULD show a failed result with the failing question", () => {
    const analysis = makeAnalysis();

    setup({
      data: {
        ...analysis,
        latest: {
          ...(analysis.latest as NonNullable<typeof analysis.latest>),
          failed: true,
          failingQuestions: [{ groupName: "Gate", questionText: "Gate Q" }],
          score: null,
        },
      },
    });

    expect(hasText("investment.matrix.failed")).toBe(true);
    expect(
      screen.getByText(/investment.matrix.failedBecause/),
    ).toBeOnTheScreen();
  });

  it("SHOULD invite to choose groups WHEN nothing was answered, hide the actions WHEN read-only AND hide the block WHEN not visible", () => {
    const { unmount } = setup({
      data: makeAnalysis({ evolution: [], latest: null, totalReviews: 0 }),
      hasGroups: false,
      readOnly: true,
    });

    expect(hasText("investment.matrix.analysis.empty")).toBe(true);
    expect(
      screen.queryByTestId(matrixTestIds.analysis.chooseGroups),
    ).toBeNull();
    expect(screen.queryByTestId(matrixTestIds.analysis.history)).toBeNull();
    unmount();

    setup({ hasGroups: false });
    expect(hasText("investment.matrix.chooseGroups")).toBe(true);
  });

  it("SHOULD render nothing WHEN not visible", () => {
    setup({ visible: false });

    expect(screen.queryByTestId(matrixTestIds.analysis.root)).toBeNull();
  });
});
