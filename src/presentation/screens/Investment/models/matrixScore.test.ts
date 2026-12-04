import { MatrixFormGroup } from "@domain/entities/investment/MatrixEntities";

import { computeLiveMatrix, pickAnswers, toggleAnswer } from "./matrixScore";

function group(
  id: string,
  kind: "ELIMINATORY" | "WEIGHTED",
  weight: null | number,
  questions: number,
): MatrixFormGroup {
  return {
    id,
    kind,
    name: `Group ${id}`,
    questions: Array.from({ length: questions }, (_, index) => ({
      hint: null,
      id: `${id}-q${index}`,
      previousAnswer: null,
      text: `Question ${id}-${index}`,
    })),
    weight,
  };
}

describe("computeLiveMatrix", () => {
  it("SHOULD weigh the groups: 25 of 33 is 76", () => {
    const groups = [
      group("a", "WEIGHTED", 1, 10),
      group("b", "WEIGHTED", 2, 8),
      group("c", "WEIGHTED", 1, 7),
    ];
    const answers: Record<string, "NO" | "YES"> = {};

    groups.forEach((item, index) => {
      const yes = [8, 6, 5][index] as number;

      item.questions.forEach((question, position) => {
        answers[question.id] = position < yes ? "YES" : "NO";
      });
    });

    const result = computeLiveMatrix(groups, answers);

    expect(result.score).toBe(76);
    expect(result.failed).toBe(false);
    expect(result.answered).toBe(25);
    expect(
      result.perGroup.map((item) => `${item.yes}/${item.answered}`),
    ).toEqual(["8/10", "6/8", "5/7"]);
  });

  it("SHOULD leave unknown and blank out AND have no score when nothing weighted is answered", () => {
    const groups = [group("a", "WEIGHTED", 1, 3)];

    expect(
      computeLiveMatrix(groups, { "a-q0": "UNKNOWN", "a-q1": null }),
    ).toMatchObject({ answered: 0, score: null, total: 3 });
  });

  it("SHOULD fail on a No in an eliminatory group and keep the weighted result as would-be", () => {
    const groups = [
      group("g", "ELIMINATORY", null, 2),
      group("a", "WEIGHTED", 2, 2),
    ];
    const result = computeLiveMatrix(groups, {
      "a-q0": "YES",
      "a-q1": "NO",
      "g-q0": "YES",
      "g-q1": "NO",
    });

    expect(result).toMatchObject({ failed: true, score: 0, wouldBe: 50 });
    expect(result.failingQuestions).toEqual([
      { groupName: "Group g", questionText: "Question g-1" },
    ]);
  });

  it("SHOULD not fail on unknown in an eliminatory group", () => {
    const result = computeLiveMatrix([group("g", "ELIMINATORY", null, 1)], {
      "g-q0": "UNKNOWN",
    });

    expect(result).toMatchObject({ failed: false, score: null });
  });
});

describe("answers", () => {
  it("SHOULD clear an answer tapped again AND list the answers for the request", () => {
    expect(toggleAnswer("YES", "YES")).toBeNull();
    expect(toggleAnswer("YES", "NO")).toBe("NO");
    expect(toggleAnswer(null, "UNKNOWN")).toBe("UNKNOWN");
    expect(pickAnswers({ q1: "YES", q2: null })).toEqual([
      { answer: "YES", questionId: "q1" },
      { answer: null, questionId: "q2" },
    ]);
  });
});
