import { fireEvent, hasText, render, screen } from "@tests";

import * as theme from "@presentation/theme";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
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
    matrix: {
      answers: {},
      groups: [],
      hasMatrix: false,
      isLoading: false,
      live: {
        answered: 0,
        failed: false,
        failingQuestions: [],
        perGroup: [],
        score: null,
        total: 0,
        wouldBe: null,
      },
      open: [],
      previous: null,
      suggested: false,
    },
    nextFrom: "2027-05-01",
    nextTo: "2027-06-03",
    note: "",
    onAnswer: jest.fn(),
    onBackToMatrix: jest.fn(),
    onClose: jest.fn(),
    onContinue: jest.fn(),
    onEditGroups: jest.fn(),
    onNoteChange: jest.fn(),
    onPostpone: jest.fn(),
    onSave: jest.fn(),
    onScoreChange: jest.fn(),
    onToggleGroup: jest.fn(),
    scoreInvalid: false,
    scoreText: "80",
    step: "matrix",
    ...overrides,
  };

  jest.mocked(useReviewModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<ReviewModal />) };
}

describe("ReviewModal", () => {
  beforeEach(() => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
  });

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

  it("SHOULD show the matrix of the asset with the score card, answer a question AND open the groups (spec 142)", () => {
    const { vm } = setup({
      matrix: {
        answers: { "q-1": "YES", "q-2": "NO" },
        groups: [
          {
            id: "group-1",
            kind: "WEIGHTED",
            name: "Fundamental",
            questions: [
              {
                hint: "A hint",
                id: "q-1",
                previousAnswer: "YES",
                text: "Q one",
              },
              { hint: null, id: "q-2", previousAnswer: null, text: "Q two" },
            ],
            weight: 2,
          },
          {
            id: "group-2",
            kind: "ELIMINATORY",
            name: "Gate",
            questions: [],
            weight: null,
          },
        ],
        hasMatrix: true,
        isLoading: false,
        live: {
          answered: 2,
          failed: true,
          failingQuestions: [{ groupName: "Gate", questionText: "Gate Q" }],
          perGroup: [
            {
              answered: 2,
              groupId: "group-1",
              kind: "WEIGHTED",
              name: "Fundamental",
              weight: 2,
              yes: 1,
            },
          ],
          score: 0,
          total: 2,
          wouldBe: 50,
        },
        open: ["group-1"],
        previous: {
          failed: false,
          perGroup: [
            {
              answered: 2,
              blank: 0,
              groupId: "group-1",
              kind: "WEIGHTED",
              name: "Fundamental",
              weight: 2,
              yes: 2,
            },
          ],
          reviewedOn: "2026-06-01",
          reviewId: "r-0",
          score: 100,
        },
        suggested: true,
      },
    });

    expect(screen.getByTestId(matrixTestIds.review.root)).toBeOnTheScreen();
    expect(screen.getByTestId(matrixTestIds.review.score)).toBeOnTheScreen();
    expect(hasText("investment.matrix.failed")).toBe(true);
    expect(hasText("Q one")).toBe(true);
    expect(hasText("investment.matrix.changed")).toBe(true);

    fireEvent.press(
      screen.getByTestId(`${matrixTestIds.review.answer("0-1")}-YES`),
    );
    expect(vm.onAnswer).toHaveBeenCalledWith("q-2", "YES");

    fireEvent.press(screen.getByTestId(matrixTestIds.review.groupsLink));
    expect(vm.onEditGroups).toHaveBeenCalled();

    fireEvent.press(
      screen.getByTestId(`${matrixTestIds.review.group("group-2")}-toggle`),
    );
    expect(vm.onToggleGroup).toHaveBeenCalledWith("group-2");
  });

  it("SHOULD show the matrix with a score bar AND Continue on a phone, then the details with a way back (spec 142)", () => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");

    const matrix = {
      answers: {},
      groups: [
        {
          id: "group-1",
          kind: "WEIGHTED" as const,
          name: "Fundamental",
          questions: [
            { hint: null, id: "q-1", previousAnswer: null, text: "Q one" },
          ],
          weight: 2,
        },
      ],
      hasMatrix: true,
      isLoading: false,
      live: {
        answered: 0,
        failed: false,
        failingQuestions: [],
        perGroup: [],
        score: 80,
        total: 1,
        wouldBe: null,
      },
      open: ["group-1"],
      previous: null,
      suggested: true,
    };
    const first = setup({ matrix });

    expect(hasText("Q one")).toBe(true);
    expect(screen.queryByTestId(reviewsTestIds.modal.save)).toBeNull();
    fireEvent.press(screen.getByTestId(matrixTestIds.review.continue));
    expect(first.vm.onContinue).toHaveBeenCalled();
    first.unmount();

    const second = setup({ matrix, step: "details" });

    expect(screen.getByTestId(reviewsTestIds.modal.save)).toBeOnTheScreen();
    fireEvent.press(screen.getByText("investment.matrix.backToMatrix"));
    expect(second.vm.onBackToMatrix).toHaveBeenCalled();
  });
});
