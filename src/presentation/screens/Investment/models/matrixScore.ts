import {
  MatrixAnswer,
  MatrixFormGroup,
  MatrixKind,
} from "@domain/entities/investment/MatrixEntities";

export interface LiveGroupResult {
  answered: number;
  groupId: string;
  kind: MatrixKind;
  name: string;
  weight: null | number;
  yes: number;
}

export interface LiveMatrix {
  answered: number;
  failed: boolean;
  failingQuestions: { groupName: string; questionText: string }[];
  perGroup: LiveGroupResult[];
  // 0 when failed, null when no weighted question was answered.
  score: null | number;
  total: number;
  wouldBe: null | number;
}

export type MatrixAnswers = Record<string, MatrixAnswer | null>;

// Spec 142 FR 12-15, the same rules as the API (which recomputes on save): only Yes and No count, a No in an
// eliminatory group fails the asset and the group never enters the percentage.
export function computeLiveMatrix(
  groups: MatrixFormGroup[],
  answers: MatrixAnswers,
): LiveMatrix {
  let yesWeight = 0;
  let answeredWeight = 0;
  let answered = 0;
  let total = 0;
  const failing: LiveMatrix["failingQuestions"] = [];
  const perGroup: LiveGroupResult[] = groups.map((group) => {
    const result: LiveGroupResult = {
      answered: 0,
      groupId: group.id,
      kind: group.kind,
      name: group.name,
      weight: group.weight,
      yes: 0,
    };

    for (const question of group.questions) {
      const answer = answers[question.id] ?? null;

      total += 1;
      if (answer !== "YES" && answer !== "NO") {
        continue;
      }
      answered += 1;
      result.answered += 1;
      result.yes += answer === "YES" ? 1 : 0;
      if (group.kind === "WEIGHTED") {
        const weight = group.weight ?? 0;

        answeredWeight += weight;
        yesWeight += answer === "YES" ? weight : 0;
      } else if (answer === "NO") {
        failing.push({ groupName: group.name, questionText: question.text });
      }
    }

    return result;
  });
  const weighted =
    answeredWeight > 0 ? Math.round((yesWeight / answeredWeight) * 100) : null;
  const failed = failing.length > 0;

  return {
    answered,
    failed,
    failingQuestions: failing,
    perGroup,
    score: failed ? 0 : weighted,
    total,
    wouldBe: failed ? weighted : null,
  };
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
