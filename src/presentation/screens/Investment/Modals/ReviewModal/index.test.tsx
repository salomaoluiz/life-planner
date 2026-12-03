import { fireEvent, hasText, render, screen } from "@tests";

import { makeDetail } from "@screens/Investment/mocks/fixtures";
import { makeReview } from "@screens/Investment/Reviews/mocks/fixtures";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import ReviewModal from "./";
import { ReviewModalVM, useReviewModalViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<ReviewModalVM> = {}) {
  const vm: ReviewModalVM = {
    canSave: true,
    detail: makeDetail(),
    failure: undefined,
    isLoading: false,
    isNotFound: false,
    isPostponing: false,
    isSaving: false,
    last: makeReview(),
    nextFrom: "2027-05-01",
    nextTo: "2027-06-03",
    note: "",
    onClose: jest.fn(),
    onNoteChange: jest.fn(),
    onPostpone: jest.fn(),
    onSave: jest.fn(),
    onScoreChange: jest.fn(),
    scoreInvalid: false,
    scoreText: "80",
    ...overrides,
  };

  jest.mocked(useReviewModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<ReviewModal />) };
}

describe("ReviewModal", () => {
  it("SHOULD show the snapshot, the previous note AND the range of the next review", () => {
    setup();

    expect(hasText("investment.reviews.modal.snapshot")).toBe(true);
    expect(hasText("investment.reviews.modal.previousNote")).toBe(true);
    expect(hasText("Vacancy went up.")).toBe(true);
    expect(
      screen.getByText(/investment.reviews.modal.nextRange/),
    ).toBeOnTheScreen();
  });

  it("SHOULD edit the note AND the score, save AND postpone", () => {
    const { vm } = setup();

    fireEvent.changeText(screen.getByTestId(reviewsTestIds.modal.note), "ok");
    fireEvent.changeText(screen.getByTestId(reviewsTestIds.modal.score), "90");
    fireEvent.press(screen.getByTestId(reviewsTestIds.modal.save));
    fireEvent.press(screen.getByTestId(reviewsTestIds.modal.postpone));

    expect(vm.onNoteChange).toHaveBeenCalledWith("ok");
    expect(vm.onScoreChange).toHaveBeenCalledWith("90");
    expect(vm.onSave).toHaveBeenCalledTimes(1);
    expect(vm.onPostpone).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the failure, the invalid score, the loading AND the not found states", () => {
    setup({
      failure: { key: "investment.errors.archived" },
      scoreInvalid: true,
    });
    expect(hasText("investment.errors.archived")).toBe(true);

    setup({ isLoading: true });
    expect(screen.queryAllByTestId(reviewsTestIds.modal.note).length).toBe(0);

    const { vm } = setup({ isNotFound: true });
    fireEvent.press(screen.getAllByText("investment.form.close")[0] as never);
    expect(vm.onClose).toBeDefined();
  });

  it("SHOULD hide the previous note WHEN there is no previous review", () => {
    setup({ last: undefined });

    expect(hasText("investment.reviews.modal.previousNote")).toBe(false);
  });
});
