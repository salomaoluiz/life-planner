import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  MatrixAnalysis,
  MatrixForm,
  MatrixGroup,
  MatrixHistory,
} from "@domain/entities/investment/MatrixEntities";

function makeAnalysis(overrides: Partial<MatrixAnalysis> = {}): MatrixAnalysis {
  return {
    changes: [
      {
        after: "YES",
        before: "NO",
        groupName: "Fundamental analysis",
        questionText: "Low debt?",
      },
    ],
    evolution: [
      { failed: false, reviewedOn: "2026-05-01", score: 60 },
      { failed: false, reviewedOn: "2026-06-01", score: 76 },
    ],
    groups: [
      {
        id: "group-1",
        kind: "WEIGHTED",
        linked: true,
        name: "Fundamental analysis",
        weight: 2,
      },
    ],
    latest: {
      answered: 2,
      byName: "Ana",
      failed: false,
      failingQuestions: [],
      perGroup: [
        {
          answered: 2,
          blank: 0,
          groupId: "group-1",
          kind: "WEIGHTED",
          name: "Fundamental analysis",
          no: 0,
          unknown: 0,
          weight: 2,
          yes: 2,
        },
      ],
      previousReviewedOn: "2026-05-01",
      reviewedOn: "2026-06-01",
      reviewId: "review-1",
      score: 76,
      total: 2,
    },
    totalReviews: 2,
    ...overrides,
  };
}

function makeForm(): MatrixForm {
  return {
    groups: [
      {
        id: "group-1",
        kind: "WEIGHTED",
        name: "Fundamental analysis",
        questions: [
          {
            hint: null,
            id: "question-1",
            previousAnswer: "YES",
            text: "Profit every year?",
          },
          {
            hint: null,
            id: "question-2",
            previousAnswer: null,
            text: "Low debt?",
          },
        ],
        weight: 2,
      },
    ],
    previous: {
      failed: false,
      perGroup: [
        {
          answered: 1,
          blank: 1,
          groupId: "group-1",
          kind: "WEIGHTED",
          name: "Fundamental analysis",
          no: 0,
          unknown: 1,
          weight: 2,
          yes: 1,
        },
      ],
      reviewedOn: "2026-05-01",
      reviewId: "review-0",
      score: 100,
    },
  };
}

function makeGroup(overrides: Partial<MatrixGroup> = {}): MatrixGroup {
  return {
    archivedAt: null,
    assetCount: 3,
    classes: [{ assetClass: InvestmentAssetClass.BR_STOCK, isDefault: true }],
    id: "group-1",
    kind: "WEIGHTED",
    name: "Fundamental analysis",
    position: 0,
    questions: [
      { hint: null, id: "question-1", position: 0, text: "Profit every year?" },
      { hint: "5 years", id: "question-2", position: 1, text: "Low debt?" },
    ],
    weight: 2,
    ...overrides,
  };
}

function makeHistory(overrides: Partial<MatrixHistory> = {}): MatrixHistory {
  const perGroup = [
    {
      answered: 2,
      blank: 0,
      groupId: "group-1",
      kind: "WEIGHTED" as const,
      name: "Fundamental analysis",
      no: 1,
      unknown: 0,
      weight: 2,
      yes: 1,
    },
  ];

  return {
    columns: [
      {
        byName: "Ana",
        failed: false,
        note: "Good quarter",
        perGroup,
        reviewedOn: "2026-06-01",
        reviewId: "review-2",
        score: 76,
      },
      {
        byName: "Ana",
        failed: true,
        note: null,
        perGroup,
        reviewedOn: "2026-05-01",
        reviewId: "review-1",
        score: 0,
      },
    ],
    nextCursor: "next",
    rows: [
      {
        cells: ["1/2", "0/2"],
        groupId: "group-1",
        kind: "GROUP",
        name: "Fundamental analysis",
      },
      {
        cells: [
          { answer: "YES", changed: true },
          { answer: "NO", changed: false },
        ],
        kind: "QUESTION",
        previousTexts: ["Old wording"],
        questionId: "question-1",
        text: "Profit every year?",
      },
    ],
    totalReviews: 7,
    ...overrides,
  };
}

export { makeAnalysis, makeForm, makeGroup, makeHistory };
