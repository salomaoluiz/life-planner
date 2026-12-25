import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { RoutineRefused } from "@domain/entities/errors";
import {
  RoutineTemplates,
  TemplateTask,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineTemplate from "@screens/Routine/hooks/useRoutineTemplate";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";

import useNewRoutineViewModel from "./useNewRoutineViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineTemplates");
jest.mock("@screens/Routine/hooks/useRoutineRooms", () => ({
  __esModule: true,
  default: () => ({ data: undefined }),
}));
jest.mock("@screens/Routine/hooks/useRoutineTemplate");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@screens/Routine/hooks/routineFlash", () => ({
  setRoutineFlash: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createRoutineFromTemplateUseCase: {
      execute: jest.fn(),
      uniqueName: "create-from-template",
    },
  },
}));

function task(name: string, weight = 2): TemplateTask {
  return {
    frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
    maintenance: null,
    name,
    notes: null,
    room: null,
    scheduleMode: "CALENDAR" as const,
    time: { kind: "PERIOD", period: "MORNING" },
    weight,
  };
}

const dogTasks = [
  "Feed (morning)",
  "Feed (evening)",
  "Walk (morning)",
  "Walk (evening)",
  "Change the water",
  "Give a bath",
  "Flea treatment",
  "Yearly vaccine",
].map((name) => task(name));
const templates: RoutineTemplates = {
  groups: [
    { key: "HOME", name: "House" },
    { key: "PET", name: "Pet" },
  ],
  items: [
    {
      canWrite: true,
      color: "#4F5BD5",
      description: null,
      icon: "dumbbell",
      id: "t-1",
      name: "My ABC",
      owner: { id: "u-1", name: "", type: OwnerType.USER },
      taskCount: 4,
      taskPreview: ["A", "B", "C"],
    },
  ],
  presets: [
    {
      color: "#B45309",
      description: "Food, walks.",
      group: "PET",
      icon: "dog",
      key: "PET_DOG",
      name: "Dog care",
      tasks: dogTasks,
    },
    {
      color: "#0E6B4F",
      description: "",
      group: "HOME",
      icon: "home",
      key: "HOME_KITCHEN",
      name: "Kitchen",
      tasks: [task("Dishes")],
    },
  ],
};
const owners = [
  { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
  { archived: false, id: "f-1", name: "Silva", type: OwnerType.FAMILY },
];
const mutate = jest.fn();

function setup(
  params: Record<string, string> = {},
  mutation: Record<string, unknown> = {},
  data: RoutineTemplates | undefined = templates,
  detail: unknown = undefined,
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest
    .mocked(useRoutineTemplates)
    .mockReturnValue({ data, error: null, refetch: jest.fn() } as never);
  jest.mocked(useRoutineTemplate).mockReturnValue({ data: detail } as never);
  jest.mocked(useMutation).mockReturnValue({
    data: undefined,
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useNewRoutineViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});

afterEach(() => jest.useRealTimers());

it("SHOULD start on the choice with the groups AND their counts, 'Your templates' last", () => {
  const { result } = setup();

  expect(result.current.step).toBe("choose");
  expect(result.current.chooseGroups.map((group) => group.key)).toEqual([
    "HOME",
    "PET",
    "MINE",
  ]);
  expect(result.current.chooseCards.map((card) => card.id)).toEqual([
    "HOME_KITCHEN",
  ]);

  act(() => result.current.onGroup("PET"));

  expect(result.current.chooseCards[0].lines).toHaveLength(8);

  act(() => result.current.onGroup("MINE"));

  expect(result.current.chooseCards[0].lines[0].name).toBe("A");
});

it("SHOULD open the review of a preset AND prefill name, color, icon AND description", () => {
  const { result } = setup();

  act(() => result.current.onGroup("PET"));
  act(() => result.current.onUse({ id: "PET_DOG", isPreset: true }));

  expect(result.current.step).toBe("review");
  expect(result.current.name).toBe("Dog care");
  expect(result.current.routineColor).toBe("#B45309");
  expect(result.current.icon).toBe("dog");
  expect(result.current.description).toBe("Food, walks.");
  expect(result.current.rows).toHaveLength(8);
  expect(result.current.colorExtra).toEqual({
    label: "routines.review.templateColor",
    value: "#B45309",
  });
});

it("SHOULD start on the review WHEN a preset key comes in the params AND go back to the choice", () => {
  const { result } = setup({ presetKey: "PET_DOG" });

  expect(result.current.step).toBe("review");
  expect(result.current.rows).toHaveLength(8);

  act(() => result.current.onBack());

  expect(result.current.step).toBe("choose");
});

it("SHOULD untick a task: the footer says 7 of 8 AND the payload has 7 tasks with weights for the family", () => {
  const { result } = setup({ presetKey: "PET_DOG" });

  act(() => result.current.onOwnerChange("f-1"));
  act(() => result.current.onToggle(6));

  expect(result.current.footer).toBe(
    'routines.review.count {"on":7,"total":8}',
  );
  expect(result.current.rows[0].weightLabel).toBe(
    "routines.tasks.form.weight.2",
  );

  act(() => result.current.onCreate());

  const payload = mutate.mock.calls[0][0];

  expect(payload.tasks).toHaveLength(7);
  expect(
    payload.tasks.map((item: { name: string }) => item.name),
  ).not.toContain("Flea treatment");
  expect(payload.tasks[0]).toHaveProperty("weight", 2);
  expect(payload).toMatchObject({
    appearance: { color: "#B45309", icon: "dog" },
    name: "Dog care",
    ownerId: "f-1",
    ownerType: "FAMILY",
    templateName: "Dog care",
  });
});

it("SHOULD hide the weights AND send none for a personal owner, and show them again when the family comes back", () => {
  const { result } = setup({ presetKey: "PET_DOG" });

  act(() => result.current.onOwnerChange("f-1"));
  expect(result.current.rows[0].weightLabel).toBeDefined();

  act(() => result.current.onOwnerChange("u-1"));
  expect(result.current.rows[0].weightLabel).toBeUndefined();
  expect(result.current.weightHint).toBe("routines.review.personalNoWeight");

  act(() => result.current.onCreate());

  expect(mutate.mock.calls[0][0].tasks[0]).not.toHaveProperty("weight");

  act(() => result.current.onOwnerChange("f-1"));
  expect(result.current.rows[0].weightLabel).toBeDefined();
  expect(result.current.weightHint).toBe("routines.review.weightHint");
});

it("SHOULD send an adjusted morning walk at 07:00", () => {
  const { result } = setup({ presetKey: "PET_DOG" });

  act(() =>
    result.current.onAdjustChange(2, {
      timeChoice: "exact",
      timeText: "07:00",
    }),
  );
  act(() => result.current.onCreate());

  expect(mutate.mock.calls[0][0].tasks[2].time).toEqual({
    kind: "EXACT",
    time: "07:00",
  });
});

it("SHOULD block the create with no ticked task, an empty name OR an invalid adjusted row", () => {
  const { result } = setup({ presetKey: "PET_DOG" });

  expect(result.current.canCreate).toBe(true);

  for (let index = 0; index < 8; index += 1) {
    act(() => result.current.onToggle(index));
  }

  expect(result.current.canCreate).toBe(false);
  expect(result.current.createLabel).toBe("routines.review.tickOne");

  act(() => result.current.onToggle(0));
  act(() => result.current.onNameChange("  "));

  expect(result.current.canCreate).toBe(false);

  act(() => result.current.onNameChange("Dog"));
  act(() =>
    result.current.onAdjustChange(0, { frequency: "weekdays", weekdays: [] }),
  );

  expect(result.current.rowErrors).toEqual([0]);
  expect(result.current.canCreate).toBe(false);
});

it("SHOULD default the owner to a writable ownerId param AND to the personal one otherwise", () => {
  expect(
    setup({ ownerId: "f-1", presetKey: "PET_DOG" }).result.current.ownerId,
  ).toBe("f-1");
  expect(
    setup({ ownerId: "x", presetKey: "PET_DOG" }).result.current.ownerId,
  ).toBe("u-1");
  expect(
    setup({ presetKey: "PET_DOG" }).result.current.ownerChips,
  ).toHaveLength(2);
});

it("SHOULD show a taken routine name on the field AND keep other errors for the line", () => {
  const taken = setup(
    { presetKey: "PET_DOG" },
    { error: new RoutineRefused("ROUTINE_NAME_TAKEN") },
  ).result.current;

  expect(taken.nameTaken).toBe(true);
  expect(taken.errorKey).toBeUndefined();

  const other = setup(
    { presetKey: "PET_DOG" },
    { error: new RoutineRefused("TASK_LIMIT") },
  ).result.current;

  expect(other.nameTaken).toBe(false);
  expect(other.errorKey).toBe("routines.errors.TASK_LIMIT");
});

it("SHOULD close the modal AND open the form of a blank routine inside a timer", () => {
  const { result } = setup();

  act(() => result.current.onScratch());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  act(() => {
    jest.runAllTimers();
  });

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_routine_form",
  );
});

it("SHOULD set the flash, close AND open the detail inside a timer WHEN the routine is created", () => {
  setup(
    { presetKey: "PET_DOG" },
    {
      data: { item: { id: "r-9" }, taskCount: 7 },
      status: "success",
    },
  );

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(setRoutineFlash).toHaveBeenCalledWith({
    count: 7,
    message: "routines.review.created",
  });
  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();

  act(() => {
    jest.runAllTimers();
  });

  expect(router.push).toHaveBeenCalledWith("/routines/detail/r-9");
});

it("SHOULD wait for the tasks of a saved template before the review", () => {
  const waiting = setup({ templateId: "t-1" }).result.current;

  expect(waiting.step).toBe("review");
  expect(waiting.isLoading).toBe(true);

  const ready = setup({ templateId: "t-1" }, {}, templates, {
    canWrite: true,
    template: {
      ...templates.items[0],
      tasks: [task("Train A"), task("Train B")],
    },
  }).result.current;

  expect(ready.isLoading).toBe(false);
  expect(ready.rows).toHaveLength(2);
  expect(ready.name).toBe("My ABC");
});

it("SHOULD use a saved template, toggle the adjust row, the icon AND the color, AND retry the query", async () => {
  const { result } = setup({ presetKey: "PET_DOG" });

  act(() => result.current.onUse({ id: "t-1", isPreset: false }));
  act(() => result.current.onUse({ id: "PET_DOG", isPreset: true }));
  act(() => result.current.onAdjust(1));

  expect(result.current.rows[1].open).toBe(true);

  act(() => result.current.onAdjust(1));
  act(() => result.current.onIconToggle());

  expect(result.current.iconOpen).toBe(true);

  act(() => result.current.onIconChange("cat"));
  act(() => result.current.onColorChange("#000000"));
  act(() => result.current.onDescriptionChange("  "));
  act(() => result.current.onCreate());

  expect(result.current.icon).toBe("cat");
  expect(result.current.iconOpen).toBe(false);
  expect(result.current.rows[1].open).toBe(false);
  expect(mutate.mock.calls[0][0].description).toBeNull();
  expect(mutate.mock.calls[0][0].appearance).toMatchObject({ icon: "cat" });
  await result.current.onRetry();
});

it("SHOULD run the use case on fetch, with the appearance spread into the payload", async () => {
  setup({ presetKey: "PET_DOG" });
  const { useCases } = jest.requireMock("@application/useCases");
  const options = jest.mocked(useMutation).mock.calls[0][0] as unknown as {
    fetch: (payload: unknown) => Promise<unknown>;
  };

  await options.fetch({ appearance: { color: "#fff" }, name: "N" });

  expect(
    useCases.createRoutineFromTemplateUseCase.execute,
  ).toHaveBeenCalledWith({ color: "#fff", name: "N" });
});

it("SHOULD ignore a create without an owner AND show nothing WHEN the preset is missing and there is no data", () => {
  setup();
  jest.mocked(useLocalSearchParams).mockReturnValue({ presetKey: "NOPE" });
  jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
  jest
    .mocked(useRoutineTemplates)
    .mockReturnValue({ data: undefined, error: null } as never);
  const { result } = renderHook(() => useNewRoutineViewModel());

  act(() => result.current.onCreate());

  expect(result.current.chooseCards).toEqual([]);
  expect(result.current.isLoading).toBe(true);
  expect(result.current.sourceName).toBe("");
  expect(result.current.colorExtra).toBeUndefined();
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD fall back to the user id AND to the second weight label WHEN the weight is out of range", () => {
  setup({ ownerId: "f-1", presetKey: "HOME_KITCHEN" });
  jest.mocked(useOwners).mockReturnValue({ data: [owners[1]] } as never);
  jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
  jest.mocked(useRoutineTemplates).mockReturnValue({
    data: {
      ...templates,
      presets: [{ ...templates.presets[1], tasks: [task("Dishes", 9)] }],
    },
    error: null,
  } as never);
  const { result } = renderHook(() => useNewRoutineViewModel());

  expect(result.current.ownerId).toBe("f-1");
  expect(result.current.ownerChips).toEqual([]);
  expect(result.current.rows[0].weightLabel).toBe(
    "routines.tasks.form.weight.2",
  );
});

it("SHOULD report a load error WHEN the templates failed without data", () => {
  setup();
  jest.mocked(useRoutineTemplates).mockReturnValue({
    data: undefined,
    error: new Error("x"),
    refetch: jest.fn(),
  } as never);
  const { result } = renderHook(() => useNewRoutineViewModel());

  expect(result.current.errorLoading).toBe(true);
});
