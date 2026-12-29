import { RoutineBalance } from "@domain/entities/routine/RoutineEntities";

// Spec 176: the artifact week (planned 21 / 8 / 5, unassigned 14, mean 11.33, spread 16, tolerance 2.27). Fake ids only.
export const ME = "user-me";
export const MARINA = "user-marina";
export const PEDRO = "user-pedro";

export function balanceFixture(
  overrides: Partial<RoutineBalance> = {},
): RoutineBalance {
  return {
    balance: { balanced: false, mean: 11.33, spread: 16, tolerance: 2.27 },
    familyId: "family-1",
    members: [
      {
        done: 8,
        name: "Ana",
        planned: 21,
        taskCount: 2,
        tasks: [
          task("bathroom", "Clean the bathroom", 4),
          task("kitchen", "Wash the kitchen", 3),
        ],
        userId: ME,
      },
      {
        done: 2,
        name: "Marina",
        planned: 8,
        taskCount: 0,
        tasks: [],
        userId: MARINA,
      },
      {
        done: 2,
        name: "Pedro",
        planned: 5,
        taskCount: 1,
        tasks: [
          { ...task("dishes", "Dishes", 1, 5), via: "ROTATION" as const },
        ],
        userId: PEDRO,
      },
    ],
    readOnly: false,
    suggestions: [
      ["bathroom", "Clean the bathroom", 4, 9],
      ["vacuum", "Vacuum the floor", 3, 10],
      ["kitchen", "Wash the kitchen", 3, 10],
    ].map(([taskId, taskName, weight, spreadAfter]) => ({
      fromUserId: ME,
      occurrences: 1,
      points: weight as number,
      routineName: "House",
      spreadAfter: spreadAfter as number,
      spreadBefore: 16,
      taskId: taskId as string,
      taskName: taskName as string,
      toUserId: PEDRO,
      weight: weight as number,
    })),
    unassigned: {
      planned: 14,
      tasks: [
        {
          assigneeIds: [ME, PEDRO],
          name: "Walk the dog",
          occurrences: 7,
          points: 14,
          routineName: "Dog",
          taskId: "walk",
          weight: 2,
        },
      ],
    },
    week: { from: "2026-12-21", phase: "CURRENT", to: "2026-12-27" },
    ...overrides,
  };
}

function task(taskId: string, name: string, weight: number, occurrences = 1) {
  return {
    name,
    occurrences,
    points: weight * occurrences,
    routineId: "routine-1",
    routineName: "House",
    taskId,
    via: "ASSIGNEE" as const,
    weight,
  };
}
