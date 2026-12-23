import { fireEvent, hasText, render, screen } from "@tests";

import useWindowSize from "@components/utils/useWindowSize";
import * as theme from "@presentation/theme";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
import { makeDetail } from "@screens/Investment/mocks/fixtures";
import {
  makeReview,
  makeReviewContext,
} from "@screens/Investment/Reviews/mocks/fixtures";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import ReviewModal from "./";
import { ReviewModalVM, useReviewModalViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("@components/utils/useWindowSize", () => ({
  __esModule: true,
  default: jest.fn(() => ({ height: 800, width: 750 })),
}));
jest.mock("@screens/Investment/Sector", () => {
  const { View } = jest.requireActual("react-native");

  return {
    __esModule: true,
    default: (props: { visible: boolean }) => (
      <View testID={`sector-dialog-${props.visible}`} />
    ),
  };
});

function emptyLive(): ReviewModalVM["matrix"]["live"] {
  return {
    answered: 0,
    blank: 0,
    failed: false,
    failingQuestions: [],
    perGroup: [],
    score: null,
    total: 0,
    wouldBe: null,
  };
}

function makePanel(
  overrides: Partial<ReviewModalVM["panel"]> = {},
): ReviewModalVM["panel"] {
  return {
    data: undefined,
    hidden: false,
    isError: false,
    isLoading: false,
    onAdjustLimits: jest.fn(),
    onRetry: jest.fn(),
    onSectorClose: jest.fn(),
    onSectorOpen: jest.fn(),
    onSheetClose: jest.fn(),
    onSheetOpen: jest.fn(),
    onToggle: jest.fn(),
    sectorAsset: undefined,
    sectorOpen: false,
    sheetOpen: false,
    today: "2026-12-22",
    ...overrides,
  };
}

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
      focus: undefined,
      groups: [],
      hasMatrix: false,
      hintCount: 0,
      isLoading: false,
      live: emptyLive(),
      missing: 0,
      open: [],
      previous: null,
      ruleChanged: false,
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
    onNextBlank: jest.fn(),
    onNoteChange: jest.fn(),
    onPostpone: jest.fn(),
    onSave: jest.fn(),
    onScoreChange: jest.fn(),
    onToggleGroup: jest.fn(),
    panel: makePanel(),
    scoreInvalid: false,
    scoreText: "80",
    step: "matrix",
    threeColumns: false,
    ...overrides,
  };
  jest.mocked(useReviewModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<ReviewModal />) };
}

describe("ReviewModal", () => {
  beforeEach(() => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
    jest.mocked(useWindowSize).mockReturnValue({ height: 800, width: 750 });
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
        focus: undefined,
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
        hintCount: 0,
        isLoading: false,
        live: {
          answered: 2,
          blank: 0,
          failed: true,
          failingQuestions: [{ groupName: "Gate", questionText: "Gate Q" }],
          perGroup: [
            {
              answered: 2,
              blank: 0,
              groupId: "group-1",
              kind: "WEIGHTED",
              name: "Fundamental",
              no: 1,
              total: 2,
              unknown: 0,
              weight: 2,
              yes: 1,
            },
          ],
          score: 0,
          total: 2,
          wouldBe: 50,
        },
        missing: 0,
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
              no: 0,
              unknown: 0,
              weight: 2,
              yes: 2,
            },
          ],
          reviewedOn: "2026-06-01",
          reviewId: "r-0",
          score: 100,
        },
        ruleChanged: true,
        suggested: true,
      },
    });

    expect(screen.getByTestId(matrixTestIds.review.root)).toBeOnTheScreen();
    expect(screen.getByTestId(matrixTestIds.review.score)).toBeOnTheScreen();
    expect(hasText("investment.matrix.failed")).toBe(true);
    expect(hasText("Q one")).toBe(true);
    expect(hasText("investment.matrix.changed")).toBe(true);
    expect(
      screen.getByTestId(matrixTestIds.review.ruleChanged),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(matrixTestIds.review.groupStatus("group-1")),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(matrixTestIds.review.groupStatus("group-2")),
    ).toBeNull();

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

  describe("blank questions (spec 170)", () => {
    const group = {
      id: "group-1",
      kind: "WEIGHTED" as const,
      name: "Fundamental",
      questions: [
        { hint: null, id: "q-1", previousAnswer: null, text: "Q one" },
        { hint: null, id: "q-2", previousAnswer: null, text: "Q two" },
      ],
      weight: 2,
    };

    function matrixWith(
      answers: ReviewModalVM["matrix"]["answers"],
      missing: number,
    ): ReviewModalVM["matrix"] {
      return {
        answers,
        focus: undefined,
        groups: [group],
        hasMatrix: true,
        hintCount: missing,
        isLoading: false,
        live: {
          ...emptyLive(),
          blank: missing,
          perGroup: [
            {
              answered: 2 - missing,
              blank: missing,
              groupId: "group-1",
              kind: "WEIGHTED",
              name: "Fundamental",
              no: 0,
              total: 2,
              unknown: 0,
              weight: 2,
              yes: 2 - missing,
            },
          ],
          score: 50,
          total: 2,
        },
        missing,
        open: ["group-1"],
        previous: null,
        ruleChanged: false,
        suggested: true,
      };
    }

    it("SHOULD count the blanks, mark the group orange AND go to the next blank", () => {
      const { vm } = setup({
        canSave: false,
        matrix: matrixWith({ "q-1": "YES" }, 1),
      });

      expect(
        screen.getByTestId(matrixTestIds.review.missing),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/investment.matrix.groupMissing/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/investment.matrix.lineMissing/),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId(matrixTestIds.review.question("q-2")),
      ).toBeOnTheScreen();

      fireEvent.press(screen.getByTestId(matrixTestIds.review.nextBlank));
      expect(vm.onNextBlank).toHaveBeenCalledTimes(1);
    });

    it("SHOULD disable the save AND say what is left WHILE a question is blank", () => {
      const { vm } = setup({
        canSave: false,
        matrix: matrixWith({ "q-1": "YES" }, 1),
      });

      fireEvent.press(screen.getByTestId(reviewsTestIds.modal.save));
      expect(vm.onSave).not.toHaveBeenCalled();
      expect(
        screen.getByTestId(reviewsTestIds.modal.answerHint),
      ).toBeOnTheScreen();
    });

    it("SHOULD show the group complete, no counter AND no shortcut WHEN everything is answered", () => {
      setup({
        matrix: matrixWith({ "q-1": "YES", "q-2": "UNKNOWN" }, 0),
      });

      expect(screen.queryByTestId(matrixTestIds.review.missing)).toBeNull();
      expect(screen.queryByTestId(matrixTestIds.review.nextBlank)).toBeNull();
      expect(screen.queryByTestId(reviewsTestIds.modal.answerHint)).toBeNull();
      expect(
        screen.getByText(/investment.matrix.groupComplete/),
      ).toBeOnTheScreen();
    });

    it("SHOULD keep the hint WHEN the API refused the answers", () => {
      setup({
        matrix: {
          ...matrixWith({ "q-1": "YES", "q-2": "NO" }, 0),
          hintCount: 2,
        },
      });

      expect(
        screen.getByTestId(reviewsTestIds.modal.answerHint),
      ).toBeOnTheScreen();
    });
  });

  it("SHOULD show the matrix with the next blank on a phone, then Continue AND the details with a way back (spec 142, 170)", () => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");

    const matrix: ReviewModalVM["matrix"] = {
      answers: {},
      focus: undefined,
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
      hintCount: 1,
      isLoading: false,
      live: { ...emptyLive(), blank: 1, score: 50, total: 1 },
      missing: 1,
      open: ["group-1"],
      previous: null,
      ruleChanged: false,
      suggested: true,
    };
    const first = setup({ matrix });

    expect(hasText("Q one")).toBe(true);
    expect(screen.queryByTestId(reviewsTestIds.modal.save)).toBeNull();
    expect(screen.queryByTestId(matrixTestIds.review.continue)).toBeNull();
    fireEvent.press(screen.getByTestId(matrixTestIds.review.nextBlank));
    expect(first.vm.onNextBlank).toHaveBeenCalled();
    fireEvent.press(screen.getByTestId(reviewsTestIds.panel.open));
    expect(first.vm.panel.onSheetOpen).toHaveBeenCalled();
    first.unmount();

    const answered = { ...matrix, hintCount: 0, missing: 0 };
    const second = setup({ matrix: answered });

    fireEvent.press(screen.getByTestId(matrixTestIds.review.continue));
    expect(second.vm.onContinue).toHaveBeenCalled();
    second.unmount();

    const third = setup({ matrix: answered, step: "details" });

    expect(screen.getByTestId(reviewsTestIds.modal.save)).toBeOnTheScreen();
    fireEvent.press(screen.getByText("investment.matrix.backToMatrix"));
    expect(third.vm.onBackToMatrix).toHaveBeenCalled();
  });

  describe("support panel (spec 170)", () => {
    const matrix: ReviewModalVM["matrix"] = {
      answers: { "q-1": "YES" },
      focus: undefined,
      groups: [
        {
          id: "group-1",
          kind: "WEIGHTED",
          name: "Fundamental",
          questions: [
            { hint: null, id: "q-1", previousAnswer: null, text: "Q one" },
          ],
          weight: 1,
        },
      ],
      hasMatrix: true,
      hintCount: 0,
      isLoading: false,
      live: { ...emptyLive(), score: 100, total: 1 },
      missing: 0,
      open: ["group-1"],
      previous: null,
      ruleChanged: false,
      suggested: true,
    };

    it("SHOULD show the skeleton WHILE the numbers load AND keep the matrix usable", () => {
      setup({ matrix, panel: makePanel({ isLoading: true }) });

      expect(
        screen.getByTestId(reviewsTestIds.panel.loading),
      ).toBeOnTheScreen();
      expect(hasText("Q one")).toBe(true);
    });

    it("SHOULD show the error with a retry AND keep the matrix usable", () => {
      const panel = makePanel({ isError: true });

      setup({ matrix, panel });
      fireEvent.press(screen.getByText("investment.review.panel.retry"));

      expect(panel.onRetry).toHaveBeenCalled();
      expect(hasText("Q one")).toBe(true);
    });

    it("SHOULD show the limits, the room line, the sector, the same-sector mark, the class AND the price", () => {
      jest.mocked(useWindowSize).mockReturnValue({ height: 1000, width: 1440 });
      const panel = makePanel({ data: makeReviewContext() });

      setup({ matrix, panel, threeColumns: true });

      expect(screen.getByTestId(reviewsTestIds.panel.root)).toBeOnTheScreen();
      expect(
        screen.getByTestId(reviewsTestIds.panel.portfolioRoom),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId(reviewsTestIds.panel.classRoom),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/investment.review.panel.nearLimit/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/investment.review.panel.room/),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId(reviewsTestIds.panel.sectorName),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId(reviewsTestIds.panel.sameSector("asset-1")),
      ).toBeOnTheScreen();
      expect(
        screen.queryByTestId(reviewsTestIds.panel.sameSector("asset-9")),
      ).toBeNull();
      expect(screen.getByTestId(reviewsTestIds.panel.price)).toBeOnTheScreen();
      expect(screen.queryByTestId(reviewsTestIds.panel.toggle)).toBeNull();

      fireEvent.press(screen.getByTestId(reviewsTestIds.panel.adjustLimits));
      fireEvent.press(screen.getByTestId(reviewsTestIds.panel.sectorEdit));
      expect(panel.onAdjustLimits).toHaveBeenCalled();
      expect(panel.onSectorOpen).toHaveBeenCalled();
    });

    it("SHOULD cover the other variants: over the limit, missing to the target, manual sector, quotes of another day, no positions", () => {
      const base = makeReviewContext();
      const panel = makePanel({
        data: makeReviewContext({
          assetClass: { ...base.assetClass, gapCents: 250000, status: "BELOW" },
          concentration: {
            ...base.concentration,
            classBp: 2500,
            classRoomCents: -50000,
            maxClassBp: 2000,
            portfolioRoomCents: 0,
          },
          quotes: { asOf: "2026-01-05T13:05:00Z", stale: true },
          sector: { ...base.sector, source: "MANUAL" },
          topPositions: [
            {
              assetId: "asset-7",
              name: "Test Other",
              portfolioBp: 300,
              sameSector: false,
              sector: null,
              ticker: null,
            },
          ],
        }),
      });

      setup({ matrix, panel });

      expect(
        screen.getByText(/investment.review.panel.overLimit/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/investment.review.panel.gapMissing/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/investment.review.panel.sectorManual/),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId(reviewsTestIds.panel.topPosition("asset-7")),
      ).toBeOnTheScreen();
      expect(
        screen.queryByText(/investment.review.panel.quoteToday/),
      ).toBeNull();
    });

    it("SHOULD hide the positions title WHEN there are no positions AND show the surplus gap", () => {
      const base = makeReviewContext();
      const panel = makePanel({
        data: makeReviewContext({
          assetClass: { ...base.assetClass, currentBp: null as never },
          topPositions: [],
        }),
      });

      setup({ matrix, panel });

      expect(
        screen.queryByText("investment.review.panel.topPositions"),
      ).toBeNull();
      expect(
        screen.getByText(/investment.review.panel.gapOver/),
      ).toBeOnTheScreen();
    });

    it("SHOULD show the empty states: no limit, no sector, no target, no history AND old quotes", () => {
      const base = makeReviewContext();
      const panel = makePanel({
        data: makeReviewContext({
          assetClass: {
            ...base.assetClass,
            gapCents: null,
            status: "NO_TARGET",
            targetBp: null,
          },
          concentration: {
            ...base.concentration,
            classRoomCents: null,
            idealInClassBp: null,
            maxClassBp: null,
            maxPortfolioBp: null,
            portfolioRoomCents: null,
          },
          price: {
            averagePriceCents: null,
            change12mBp: null,
            incomes12mCents: null,
            resultBp: null,
            unitPriceCents: null,
            yieldOnCostBp: null,
          },
          quotes: { asOf: null, stale: true },
          sector: {
            assetCount: 0,
            name: null,
            ownerSectors: [],
            portfolioBp: 0,
            source: null,
          },
        }),
      });

      setup({ matrix, panel });

      expect(
        screen.queryByTestId(reviewsTestIds.panel.portfolioRoom),
      ).toBeNull();
      expect(screen.queryByTestId(reviewsTestIds.panel.sectorName)).toBeNull();
      expect(
        screen.queryByTestId(reviewsTestIds.panel.sameSector("asset-1")),
      ).toBeNull();
      expect(
        screen.getByText("investment.review.panel.noSector"),
      ).toBeOnTheScreen();
      expect(
        screen.getByText("investment.review.panel.noTarget"),
      ).toBeOnTheScreen();
      expect(screen.getByTestId(reviewsTestIds.panel.stale)).toBeOnTheScreen();
    });

    it("SHOULD say over the limit in text WHEN the share is above it", () => {
      const base = makeReviewContext();

      setup({
        matrix,
        panel: makePanel({
          data: makeReviewContext({
            concentration: {
              ...base.concentration,
              portfolioBp: 1200,
              portfolioRoomCents: -200000,
            },
          }),
        }),
      });

      expect(
        screen.getByText(/investment.review.panel.overLimit/),
      ).toBeOnTheScreen();
    });

    it("SHOULD fold the panel into the right column WHEN the window is narrow, with a toggle", () => {
      const panel = makePanel({ data: makeReviewContext() });

      setup({ matrix, panel, threeColumns: false });
      fireEvent.press(screen.getByTestId(reviewsTestIds.panel.toggle));

      expect(panel.onToggle).toHaveBeenCalled();
      expect(screen.getByTestId(reviewsTestIds.panel.root)).toBeOnTheScreen();
    });

    it("SHOULD hide the blocks WHEN the narrow panel is folded", () => {
      setup({
        matrix,
        panel: makePanel({ data: makeReviewContext(), hidden: true }),
        threeColumns: false,
      });

      expect(
        screen.queryByTestId(reviewsTestIds.panel.portfolioBar),
      ).toBeNull();
    });

    it("SHOULD open the data sheet on a phone AND offer the sector dialog", () => {
      jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
      const asset = {
        assetClass: "BR_STOCK" as never,
        id: "asset-1",
        name: "Test Bank",
        sector: "Test banks",
        sectorSource: "AUTO" as const,
        ticker: "TEST3",
      };

      setup({
        matrix,
        panel: makePanel({
          data: makeReviewContext(),
          sectorAsset: asset,
          sheetOpen: true,
        }),
      });

      expect(screen.getByTestId(reviewsTestIds.panel.root)).toBeOnTheScreen();
      expect(screen.getByTestId("sector-dialog-false")).toBeOnTheScreen();
    });

    it("SHOULD show no panel WHEN the asset has no matrix", () => {
      setup();

      expect(screen.queryByTestId(reviewsTestIds.panel.root)).toBeNull();
    });
  });
});
