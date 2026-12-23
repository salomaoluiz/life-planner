import { InvestmentAssetClass } from "@domain/entities/investment/enums";

export interface MatrixAnalysis {
  changes: {
    after: string;
    before: string;
    groupName: string;
    questionText: string;
  }[];
  evolution: { failed: boolean; reviewedOn: string; score: null | number }[];
  groups: MatrixAssetGroup[];
  latest: MatrixAnalysisLatest | null;
  totalReviews: number;
}

export interface MatrixAnalysisLatest {
  answered: number;
  byName: string;
  failed: boolean;
  failingQuestions: MatrixFailingQuestion[];
  perGroup: MatrixGroupResult[];
  previousReviewedOn: null | string;
  reviewedOn: string;
  reviewId: string;
  score: null | number;
  total: number;
}

// Spec 142: the Fundamental matrix. Enum values are identical to the API's.
export type MatrixAnswer = "NO" | "UNKNOWN" | "YES";

// A group the asset can use, with its link state.
export interface MatrixAssetGroup {
  id: string;
  kind: MatrixKind;
  linked: boolean;
  name: string;
  weight: null | number;
}

export interface MatrixClassLink {
  assetClass: InvestmentAssetClass;
  isDefault: boolean;
}

export interface MatrixFailingQuestion {
  groupName: string;
  questionText: string;
}

export interface MatrixForm {
  groups: MatrixFormGroup[];
  previous: MatrixFormPrevious | null;
}

export interface MatrixFormGroup {
  id: string;
  kind: MatrixKind;
  name: string;
  questions: MatrixFormQuestion[];
  weight: null | number;
}

export interface MatrixFormPrevious {
  failed: boolean;
  perGroup: MatrixGroupResult[];
  reviewedOn: string;
  reviewId: string;
  score: null | number;
}

export interface MatrixFormQuestion {
  hint: null | string;
  id: string;
  previousAnswer: MatrixAnswer | null;
  text: string;
}

export interface MatrixGroup {
  archivedAt: null | string;
  assetCount: number;
  classes: MatrixClassLink[];
  id: string;
  kind: MatrixKind;
  name: string;
  position: number;
  questions: MatrixQuestion[];
  weight: null | number;
}

export interface MatrixGroupResult {
  answered: number;
  blank: number;
  groupId: null | string;
  kind: MatrixKind;
  name: string;
  // Spec 170: counts of No and of "Don't know" (blank keeps counting "Don't know" and empty).
  no: number;
  unknown: number;
  weight: null | number;
  yes: number;
}

export type MatrixHistory = {
  columns: MatrixHistoryColumn[];
  nextCursor: null | string;
  rows: MatrixHistoryRow[];
  totalReviews: number;
};

export type MatrixHistoryAnswer = "ABSENT" | "BLANK" | "NO" | "UNKNOWN" | "YES";

export interface MatrixHistoryColumn {
  byName: string;
  failed: boolean;
  note: null | string;
  perGroup: MatrixGroupResult[];
  reviewedOn: string;
  reviewId: string;
  score: null | number;
}

export type MatrixHistoryRow =
  | {
      cells: string[];
      groupId: null | string;
      kind: "GROUP";
      name: string;
    }
  | {
      cells: { answer: MatrixHistoryAnswer; changed: boolean }[];
      kind: "QUESTION";
      previousTexts: string[];
      questionId: null | string;
      text: string;
    };

export type MatrixKind = "ELIMINATORY" | "WEIGHTED";

export interface MatrixQuestion {
  hint: null | string;
  id: string;
  position: number;
  text: string;
}

// The matrix result the API recomputes when a review is saved.
export interface MatrixResult {
  answered: number;
  failed: boolean;
  perGroup: MatrixGroupResult[];
  score: null | number;
  total: number;
}

// Stored on a review (spec 142 FR 16).
export interface MatrixReviewTag {
  failed: boolean;
  score: null | number;
}

export interface MatrixTemplateGroup {
  classes: MatrixClassLink[];
  key: string;
  kind: MatrixKind;
  name: string;
  questions: { hint: null | string; text: string }[];
  weight: null | number;
}

export interface MatrixUpdateResult {
  group: MatrixGroup;
  removedFromAssets: number;
}
