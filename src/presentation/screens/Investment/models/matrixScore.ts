import {
  MatrixAnswer,
  MatrixFormGroup,
  MatrixKind,
} from "@domain/entities/investment/MatrixEntities";

// Spec 170 section 13: reviews saved before this day were scored with the old rule (Yes among answered only).
export const MATRIX_RULE_CHANGED_ON = "2026-12-22";

export interface GroupState {
  complete: boolean;
  missing: number;
  total: number;
}

export interface LiveGroupResult {
  answered: number;
  // Questions with no answer at all (spec 170: the ones that still block the save). "Don't know" is an answer.
  blank: number;
  groupId: string;
  kind: MatrixKind;
  name: string;
  no: number;
  total: number;
  unknown: number;
  weight: null | number;
  yes: number;
}

export interface LiveMatrix {
  // Yes and No only (the API meaning); the header "X of Y answered" uses `total - blank`.
  answered: number;
  // Questions with no answer in every group.
  blank: number;
  failed: boolean;
  failingQuestions: { groupName: string; questionText: string }[];
  perGroup: LiveGroupResult[];
  // 0 when failed, null when no weighted group has weight to count.
  score: null | number;
  total: number;
  wouldBe: null | number;
}

export type MatrixAnswers = Record<string, MatrixAnswer | null>;

// Spec 170 FR 1-5, the same rules as the API (which recomputes on save): the score starts at 50, each Yes adds and
// each No subtracts the weight of the question (group weight / questions of the group), "Don't know" and blank are
// neutral but keep their weight in the denominator. A No in an eliminatory group fails the asset (score 0).
export function computeLiveMatrix(
  groups: MatrixFormGroup[],
  answers: MatrixAnswers,
): LiveMatrix {
  let balance = 0;
  let totalWeight = 0;
  let answered = 0;
  let blank = 0;
  let total = 0;
  const failing: LiveMatrix["failingQuestions"] = [];
  const perGroup: LiveGroupResult[] = groups.map((group) => {
    const result: LiveGroupResult = {
      answered: 0,
      blank: 0,
      groupId: group.id,
      kind: group.kind,
      name: group.name,
      no: 0,
      total: group.questions.length,
      unknown: 0,
      weight: group.weight,
      yes: 0,
    };
    const weighted = group.kind === "WEIGHTED" && group.questions.length > 0;
    const each = weighted ? (group.weight ?? 0) / group.questions.length : 0;

    totalWeight += each * group.questions.length;
    for (const question of group.questions) {
      const answer = answers[question.id] ?? null;

      total += 1;
      if (answer === null) {
        blank += 1;
        result.blank += 1;
        continue;
      }
      if (answer === "UNKNOWN") {
        result.unknown += 1;
        continue;
      }
      answered += 1;
      result.answered += 1;
      result.yes += answer === "YES" ? 1 : 0;
      result.no += answer === "NO" ? 1 : 0;
      if (weighted) {
        balance += answer === "YES" ? each : -each;
      } else if (group.kind === "ELIMINATORY" && answer === "NO") {
        failing.push({ groupName: group.name, questionText: question.text });
      }
    }

    return result;
  });
  const formula =
    totalWeight > 0 ? Math.round(50 + (50 * balance) / totalWeight) : null;
  const failed = failing.length > 0;

  return {
    answered,
    blank,
    failed,
    failingQuestions: failing,
    perGroup,
    score: failed ? 0 : formula,
    total,
    wouldBe: failed ? formula : null,
  };
}

// First question without an answer, in group order and then question order (spec 170 FR 13).
export function firstBlankQuestion(
  groups: MatrixFormGroup[],
  answers: MatrixAnswers,
): null | { groupId: string; questionId: string } {
  for (const group of groups) {
    for (const question of group.questions) {
      if ((answers[question.id] ?? null) === null) {
        return { groupId: group.id, questionId: question.id };
      }
    }
  }

  return null;
}

// Spec 170 FR 12: a group is complete when every question has an answer ("Don't know" counts).
export function groupState(
  group: MatrixFormGroup,
  answers: MatrixAnswers,
): GroupState {
  const missing = group.questions.filter(
    (question) => (answers[question.id] ?? null) === null,
  ).length;

  return { complete: missing === 0, missing, total: group.questions.length };
}

export function pickAnswers(answers: MatrixAnswers) {
  return Object.entries(answers).map(([questionId, answer]) => ({
    answer,
    questionId,
  }));
}

// Tap the chosen option again to clear it (FR 26).
export function toggleAnswer(
  current: MatrixAnswer | null,
  next: MatrixAnswer,
): MatrixAnswer | null {
  return current === next ? null : next;
}
