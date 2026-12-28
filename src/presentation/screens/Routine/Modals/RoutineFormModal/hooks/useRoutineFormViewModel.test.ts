import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import { ownersFixture, routineFixture } from "../../../mocks/fixtures";
import useRoutineFormViewModel from "./useRoutineFormViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    createRoutineUseCase: { execute: jest.fn(), uniqueName: "create" },
    updateRoutineUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const mutate = jest.fn();

function setup(
  params: Record<string, string> = {},
  mutation: Record<string, unknown> = {},
  owners = [...ownersFixture],
  existing?: unknown,
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(useRoutineQuery).mockReturnValue({ data: existing } as never);
  jest.mocked(useMutation).mockReturnValue({
    data: undefined,
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useRoutineFormViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD not save WITHOUT a name AND show the errors after the attempt", () => {
  const { result } = setup();

  act(() => result.current.onSave());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.triedSave).toBe(true);
  expect(result.current.errors.name).toBe(true);
});

it("SHOULD create a personal routine WITHOUT the default color AND icon", () => {
  const { result } = setup();

  act(() => result.current.onNameChange("Workout"));
  act(() => result.current.onSave());

  expect(mutate).toHaveBeenCalledWith({
    appearance: {},
    description: "",
    name: "Workout",
    ownerId: "u-1",
    ownerType: "USER",
  });
});

it("SHOULD send the picked color AND icon, for the chosen family", () => {
  const { result } = setup();

  act(() => {
    result.current.onNameChange("House");
    result.current.onOwnerChange("f-1");
    result.current.onColorChange("#10B981");
    result.current.onIconChange("home");
  });
  act(() => result.current.onSave());

  expect(result.current.showOwnerPicker).toBe(true);
  expect(mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      appearance: { color: "#10B981", icon: "home" },
      ownerId: "f-1",
      ownerType: "FAMILY",
    }),
  );
});

it("SHOULD hide the owner picker WITH a single owner", () => {
  expect(setup({}, {}, [ownersFixture[0]]).result.current.showOwnerPicker).toBe(
    false,
  );
});

it("SHOULD start from the stored routine AND keep the owner read only WHEN editing", () => {
  const { result } = setup({ id: "r-1" }, {}, [...ownersFixture], {
    item: routineFixture({ description: "Chores" }),
  });

  expect(result.current.isEditing).toBe(true);
  expect(result.current.name).toBe("House");
  expect(result.current.description).toBe("Chores");
  expect(result.current.ownerName).toBe("Family One");
  expect(result.current.showOwnerPicker).toBe(false);
});

it("SHOULD close AND open the new routine WHEN created", () => {
  jest.useFakeTimers();
  setup({}, { data: { id: "r-9" }, status: "success" });
  jest.runAllTimers();
  jest.useRealTimers();

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).toHaveBeenCalledWith("/routines/detail/r-9");
});

it("SHOULD only close WHEN edited", () => {
  setup({ id: "r-1" }, { data: { id: "r-1" }, status: "success" });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();
});

it("SHOULD put a taken name under the name AND other refusals under the form", () => {
  expect(
    setup({}, { error: new RoutineRefused("ROUTINE_NAME_TAKEN") }).result
      .current,
  ).toMatchObject({ formError: undefined, nameTaken: true });
  expect(
    setup({}, { error: new RoutineRefused("ROUTINE_LIMIT") }).result.current,
  ).toMatchObject({
    formError: "routines.errors.ROUTINE_LIMIT",
    nameTaken: false,
  });
});

it("SHOULD run the create AND the update use cases through the mutation", async () => {
  const { useCases } = jest.requireMock("@application/useCases");

  setup();
  const create = jest.mocked(useMutation).mock.calls[0][0].fetch;
  await create({
    appearance: { icon: "home" },
    description: "",
    name: "A",
    ownerId: "u-1",
    ownerType: "USER",
  } as never);
  expect(useCases.createRoutineUseCase.execute).toHaveBeenCalledWith({
    description: "",
    icon: "home",
    name: "A",
    ownerId: "u-1",
    ownerType: "USER",
  });

  setup({ id: "r-1" });
  const update = jest.mocked(useMutation).mock.calls[1][0].fetch;
  await update({
    appearance: {},
    description: "d",
    name: "B",
    ownerId: "u-1",
    ownerType: "USER",
  } as never);
  expect(useCases.updateRoutineUseCase.execute).toHaveBeenCalledWith({
    description: "d",
    id: "r-1",
    name: "B",
  });
});
