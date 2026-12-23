import { MatrixFormGroup } from "@domain/entities/investment/MatrixEntities";

import {
  computeLiveMatrix,
  firstBlankQuestion,
  groupState,
  MatrixAnswers,
  pickAnswers,
  toggleAnswer,
} from "./matrixScore";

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

// Spec 170 FR 6: group A weight 1 with 4 questions, group B weight 2 with 2 questions, total weight 3.
const groupA = group("a", "WEIGHTED", 1, 4);
const groupB = group("b", "WEIGHTED", 2, 2);

function answersOf(
  value: "NO" | "UNKNOWN" | "YES",
  target: ReturnType<typeof group>,
  count = target.questions.length,
): MatrixAnswers {
  return Object.fromEntries(
    target.questions.slice(0, count).map((question) => [question.id, value]),
  );
}

describe("computeLiveMatrix", () => {
  it.each([
    ["all blank", {}, 50],
    ["one Yes in A", answersOf("YES", groupA, 1), 54],
    ["one No in A", answersOf("NO", groupA, 1), 46],
    ["one Yes in B", answersOf("YES", groupB, 1), 67],
    ["one No in B", answersOf("NO", groupB, 1), 33],
    [
      "all Yes",
      { ...answersOf("YES", groupA), ...answersOf("YES", groupB) },
      100,
    ],
    ["all No", { ...answersOf("NO", groupA), ...answersOf("NO", groupB) }, 0],
    [
      "A all Yes and B all No",
      { ...answersOf("YES", groupA), ...answersOf("NO", groupB) },
      33,
    ],
  ])(
    "SHOULD give the FR 6 reference value WHEN %s",
    (_name, answers, score) => {
      expect(computeLiveMatrix([groupA, groupB], answers).score).toBe(score);
    },
  );

  it("SHOULD move the score by the same amount for a Yes and a No, whatever the other answers", () => {
    const base: MatrixAnswers = {
      ...answersOf("YES", groupA, 1),
      ...answersOf("NO", groupB, 1),
    };
    const before = computeLiveMatrix([groupA, groupB], base);
    const target = groupA.questions[3].id;
    const up = computeLiveMatrix([groupA, groupB], {
      ...base,
      [target]: "YES",
    });
    const down = computeLiveMatrix([groupA, groupB], {
      ...base,
      [target]: "NO",
    });

    // Each score is rounded to a whole number, so the two steps may differ by one point.
    expect(
      Math.abs(
        (up.score as number) -
          (before.score as number) -
          ((before.score as number) - (down.score as number)),
      ),
    ).toBeLessThanOrEqual(1);
  });

  it("SHOULD keep unknown neutral AND count it as answered in the blank number", () => {
    const result = computeLiveMatrix(
      [groupA, groupB],
      answersOf("UNKNOWN", groupA),
    );

    expect(result.score).toBe(50);
    expect(result.blank).toBe(2);
    expect(result.answered).toBe(0);
    expect(result.perGroup[0]).toMatchObject({
      blank: 0,
      no: 0,
      total: 4,
      unknown: 4,
      yes: 0,
    });
  });

  it("SHOULD count yes, no and blank per group", () => {
    const result = computeLiveMatrix([groupA], {
      "a-q0": "YES",
      "a-q1": "NO",
      "a-q2": "UNKNOWN",
    });

    expect(result.perGroup[0]).toMatchObject({
      answered: 2,
      blank: 1,
      no: 1,
      unknown: 1,
      yes: 1,
    });
    expect(result.blank).toBe(1);
  });

  it("SHOULD have no score WHEN no group has weight to count AND never divide by zero", () => {
    const groups = [
      group("z", "WEIGHTED", 0, 2),
      group("e", "ELIMINATORY", null, 1),
      group("empty", "WEIGHTED", 3, 0),
    ];
    const result = computeLiveMatrix(groups, { "z-q0": "YES" });

    expect(result.score).toBeNull();
    expect(result.wouldBe).toBeNull();
    expect(computeLiveMatrix([], {}).score).toBeNull();
  });

  it("SHOULD ignore a group with weight and no questions", () => {
    expect(
      computeLiveMatrix([group("x", "WEIGHTED", 5, 0), groupA], {
        "a-q0": "YES",
      }).score,
    ).toBe(computeLiveMatrix([groupA], { "a-q0": "YES" }).score);
  });

  it("SHOULD fail on a No in an eliminatory group and keep the formula value as would-be", () => {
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

  it("SHOULD give the reference value as would-be WHEN an eliminatory No comes with blanks", () => {
    const result = computeLiveMatrix(
      [group("g", "ELIMINATORY", null, 1), groupA, groupB],
      { "a-q0": "YES", "g-q0": "NO" },
    );

    expect(result).toMatchObject({ failed: true, score: 0, wouldBe: 54 });
  });

  it("SHOULD not fail on unknown in an eliminatory group", () => {
    const result = computeLiveMatrix([group("g", "ELIMINATORY", null, 1)], {
      "g-q0": "UNKNOWN",
    });

    expect(result).toMatchObject({ failed: false, score: null });
  });
});

describe("firstBlankQuestion", () => {
  it("SHOULD return the first blank in group order and then question order", () => {
    expect(
      firstBlankQuestion([groupA, groupB], {
        "a-q0": "YES",
        "a-q1": "UNKNOWN",
        "a-q2": "NO",
        "a-q3": "YES",
        "b-q1": "YES",
      }),
    ).toEqual({ groupId: "b", questionId: "b-q0" });
  });

  it("SHOULD return null WHEN every question has an answer", () => {
    expect(
      firstBlankQuestion([groupB], { "b-q0": "UNKNOWN", "b-q1": "YES" }),
    ).toBeNull();
  });
});

describe("groupState", () => {
  it("SHOULD report the missing questions of a group", () => {
    expect(groupState(groupA, { "a-q0": "YES" })).toEqual({
      complete: false,
      missing: 3,
      total: 4,
    });
  });

  it("SHOULD be complete WHEN every question has an answer, unknown included", () => {
    expect(groupState(groupB, answersOf("UNKNOWN", groupB))).toEqual({
      complete: true,
      missing: 0,
      total: 2,
    });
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
