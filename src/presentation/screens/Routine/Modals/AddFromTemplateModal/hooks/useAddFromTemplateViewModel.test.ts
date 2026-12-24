import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import {
  RoutineTemplates,
  TemplateTask,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineTemplate from "@screens/Routine/hooks/useRoutineTemplate";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";

import useAddFromTemplateViewModel from "./useAddFromTemplateViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/useRoutineTemplate");
jest.mock("@screens/Routine/hooks/useRoutineTemplates");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@screens/Routine/hooks/routineFlash", () => ({
  setRoutineFlash: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    addTemplateTasksUseCase: { execute: jest.fn(), uniqueName: "add" },
  },
}));

function task(name: string, weight = 3): TemplateTask {
  return {
    frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
    name,
    notes: null,
    time: { kind: "ANY" },
    weight,
  };
}

const templates: RoutineTemplates = {
  groups: [{ key: "HOME", name: "House" }],
  items: [],
  presets: [
    {
      color: "#0E6B4F",
      description: "",
      group: "HOME",
      icon: "home",
      key: "HOME_WEEKLY_CLEANING",
      name: "Weekly cleaning",
      tasks: [
        task("Vacuum the house"),
        task("Clean the bathrooms"),
        task("Mop the floor"),
        task("Dust the furniture"),
        task("Change the bed sheets"),
        task("Clean the fridge"),
      ],
    },
  ],
};
const mutate = jest.fn();

function routine(
  ownerType: OwnerType,
  existing: string[] = ["Clean the bathrooms", "dust the furniture"],
) {
  return {
    item: {
      id: "r-1",
      name: "House",
      owner: {
        id: "o-1",
        name: ownerType === OwnerType.USER ? "" : "Silva",
        type: ownerType,
      },
    },
    tasks: existing.map((name) => ({ name })),
  };
}

function setup(
  detail = routine(OwnerType.FAMILY),
  mutation: Record<string, unknown> = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({ data: detail } as never);
  jest
    .mocked(useRoutineTemplates)
    .mockReturnValue({ data: templates } as never);
  jest.mocked(useRoutineTemplate).mockReturnValue({ data: undefined } as never);
  jest.mocked(useMutation).mockReturnValue({
    data: undefined,
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useAddFromTemplateViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD pick the first template AND set aside the two tasks the routine already has", () => {
  const { result } = setup();

  expect(result.current.list[0]).toMatchObject({
    id: "HOME_WEEKLY_CLEANING",
    selected: true,
  });
  expect(result.current.rows.map((row) => row.name)).toEqual([
    "Vacuum the house",
    "Mop the floor",
    "Change the bed sheets",
    "Clean the fridge",
  ]);
  expect(result.current.existing).toEqual([
    "Clean the bathrooms",
    "Dust the furniture",
  ]);
  expect(result.current.footer).toBe(
    'routines.addTemplate.footer_other {"count":4,"total":6}',
  );
  expect(result.current.confirmLabel).toBe(
    'routines.addTemplate.confirm_other {"count":4}',
  );
});

it("SHOULD send only the ticked rows with their weights for a family routine", () => {
  const { result } = setup();

  act(() => result.current.onToggle(5));
  act(() => result.current.onConfirm());

  const payload = mutate.mock.calls[0][0];

  expect(payload.routineId).toBe("r-1");
  expect(payload.tasks.map((item: { name: string }) => item.name)).toEqual([
    "Vacuum the house",
    "Mop the floor",
    "Change the bed sheets",
  ]);
  expect(payload.tasks[0]).toHaveProperty("weight", 3);
  expect(result.current.rows[3].checked).toBe(false);
});

it("SHOULD send no weight for a personal routine", () => {
  const { result } = setup(routine(OwnerType.USER, []));

  act(() => result.current.onConfirm());

  expect(mutate.mock.calls[0][0].tasks[0]).not.toHaveProperty("weight");
  expect(result.current.rows[0].weightLabel).toBeUndefined();
});

it("SHOULD not add with nothing ticked", () => {
  const { result } = setup();

  [0, 2, 4, 5].forEach((index) => act(() => result.current.onToggle(index)));

  expect(result.current.canAdd).toBe(false);

  act(() => result.current.onConfirm());

  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD set the 'already existed' flash WHEN the server skipped some AND the plain one otherwise", () => {
  setup(routine(OwnerType.FAMILY), {
    data: { created: 4, items: [], skipped: ["A", "B"] },
    status: "success",
  });

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(setRoutineFlash).toHaveBeenCalledWith({
    count: 4,
    message: "routines.addTemplate.doneSkipped",
    skipped: 2,
  });
  expect(modalNavigation.closeModal).toHaveBeenCalled();

  jest.clearAllMocks();
  setup(routine(OwnerType.FAMILY), {
    data: { created: 6, items: [], skipped: [] },
    status: "success",
  });

  expect(setRoutineFlash).toHaveBeenCalledWith({
    count: 6,
    message: "routines.addTemplate.done",
    skipped: 0,
  });
});

it("SHOULD show the server error in the line", () => {
  const { result } = setup(routine(OwnerType.FAMILY), {
    error: new RoutineRefused("ROUTINE_TEMPLATE_NOTHING_TO_ADD"),
  });

  expect(result.current.errorKey).toBe(
    "routines.errors.ROUTINE_TEMPLATE_NOTHING_TO_ADD",
  );
});
