import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useOwners from "@presentation/hooks/useOwners";
import useRoomMutations from "@screens/Routine/hooks/useRoomMutations";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";

import useRoomsViewModel from "./useRoomsViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@application/providers/user", () => ({
  useUser: () => ({ data: { profile: { id: "u-1" } } }),
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineRooms");
jest.mock("@screens/Routine/hooks/useRoomMutations");
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));

const mutations = {
  busy: false,
  create: jest.fn(),
  remove: jest.fn(),
  reorder: jest.fn(),
  update: jest.fn(),
};

function room(id: string, position: number, taskCount = 0) {
  return {
    color: "#C2410C",
    icon: "home",
    id,
    name: `Room ${id}`,
    owner: { id: "u-1", type: OwnerType.USER },
    position,
    taskCount,
  };
}

function setup(
  items = [room("a", 1, 3), room("b", 2)],
  owners = [{ archived: false, id: "u-1", name: "Ana", type: OwnerType.USER }],
  readOnly = false,
  params: Record<string, string> = { ownerId: "u-1", ownerType: "USER" },
) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest
    .mocked(useRoutineRooms)
    .mockReturnValue({ data: { items, readOnly }, isFetching: false } as never);
  jest.mocked(useRoomMutations).mockReturnValue(mutations as never);

  return renderHook(() => useRoomsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.values(mutations).forEach((value) => {
    if (typeof value === "function") {
      (value as jest.Mock).mockResolvedValue(undefined);
    }
  });
});

it("SHOULD list the rooms by position with their task count text", () => {
  const { result } = setup([room("b", 2), room("a", 1, 3)]);

  expect(result.current.rooms.map((item) => item.id)).toEqual(["a", "b"]);
  expect(result.current.rooms[0].countText).toBe(
    'routines.rooms.count_other {"count":3}',
  );
  expect(result.current.rooms[1].countText).toBe("routines.rooms.countNone");
  expect(useRoutineRooms).toHaveBeenCalledWith({
    ownerId: "u-1",
    ownerType: OwnerType.USER,
  });
});

it("SHOULD create a room WITH the trimmed name, the color AND the icon for the owner", async () => {
  const { result } = setup();

  act(() => {
    result.current.onNameChange("  Office ");
    result.current.onColorChange("#0E7490");
    result.current.onIconChange("desk");
  });
  await act(async () => result.current.onSubmit());

  expect(mutations.create).toHaveBeenCalledWith({
    color: "#0E7490",
    icon: "desk",
    locale: "en-US",
    name: "Office",
    ownerId: "u-1",
    ownerType: OwnerType.USER,
  });
  expect(result.current.form.name).toBe("");
});

it("SHOULD NOT create a room WITHOUT a name AND show the hint on the field", async () => {
  const { result } = setup();

  await act(async () => result.current.onSubmit());

  expect(mutations.create).not.toHaveBeenCalled();
  expect(result.current.nameError).toBe("routines.rooms.nameHint");
});

it("SHOULD fill the form to edit a room AND update it", async () => {
  const { result } = setup();

  act(() => result.current.onEdit("a"));

  expect(result.current.editingId).toBe("a");
  expect(result.current.form.name).toBe("Room a");

  act(() => result.current.onNameChange("Cozinha"));
  await act(async () => result.current.onSubmit());

  expect(mutations.update).toHaveBeenCalledWith("a", {
    color: "#C2410C",
    icon: "home",
    name: "Cozinha",
  });
  expect(result.current.editingId).toBeNull();
});

it("SHOULD put a taken name under the name AND other refusals under the form", async () => {
  const { result } = setup();

  mutations.create.mockRejectedValueOnce(new RoutineRefused("ROOM_NAME_TAKEN"));
  act(() => result.current.onNameChange("Kitchen"));
  await act(async () => result.current.onSubmit());

  expect(result.current.nameError).toBe("routines.errors.ROOM_NAME_TAKEN");
  expect(result.current.formError).toBeUndefined();

  mutations.create.mockRejectedValueOnce(new RoutineRefused("ICON_NOT_FOUND"));
  act(() => result.current.onNameChange("Kitchen 2"));
  await act(async () => result.current.onSubmit());

  expect(result.current.formError).toBe("routines.errors.ICON_NOT_FOUND");
});

it("SHOULD show the limit AND not create WHEN the owner has 50 rooms", async () => {
  const many = Array.from({ length: 50 }, (_, index) =>
    room(`r${index}`, index),
  );
  const { result } = setup(many);

  expect(result.current.limitReached).toBe(true);

  act(() => result.current.onNameChange("One more"));
  await act(async () => result.current.onSubmit());

  expect(mutations.create).not.toHaveBeenCalled();
});

it("SHOULD show the limit WHEN the API refuses with ROOM_LIMIT", async () => {
  const { result } = setup();

  mutations.create.mockRejectedValueOnce(new RoutineRefused("ROOM_LIMIT"));
  act(() => result.current.onNameChange("One more"));
  await act(async () => result.current.onSubmit());

  expect(result.current.limitReached).toBe(true);
  expect(result.current.formError).toBeUndefined();
});

it("SHOULD confirm a delete with the task count AND delete through the mutation", async () => {
  const { result } = setup();

  act(() => result.current.onDeleteRequest("a"));

  expect(result.current.deleting).toEqual({
    body: 'routines.rooms.deleteConfirmBody_other {"count":3}',
    id: "a",
    title: 'routines.rooms.deleteConfirm {"name":"Room a"}',
  });

  await act(async () => result.current.onDeleteConfirm());

  expect(mutations.remove).toHaveBeenCalledWith("a");
  expect(result.current.deleting).toBeNull();

  act(() => result.current.onDeleteRequest("b"));

  expect(result.current.deleting?.body).toBe(
    "routines.rooms.deleteConfirmNone",
  );

  act(() => result.current.onDeleteCancel());

  expect(result.current.deleting).toBeNull();
});

it("SHOULD reorder WITH the full id list, by drag AND by Move up / down", async () => {
  const { result } = setup([room("a", 1), room("b", 2), room("c", 3)]);

  await act(async () =>
    result.current.onReorder([
      result.current.rooms[2],
      result.current.rooms[0],
      result.current.rooms[1],
    ]),
  );

  expect(mutations.reorder).toHaveBeenLastCalledWith({
    ids: ["c", "a", "b"],
    locale: "en-US",
    ownerId: "u-1",
    ownerType: OwnerType.USER,
  });

  await act(async () => result.current.onMove("b", -1));

  expect(mutations.reorder).toHaveBeenLastCalledWith(
    expect.objectContaining({ ids: ["b", "a", "c"] }),
  );
});

it("SHOULD offer the owner chips only WITH more than one writable owner AND switch owner", () => {
  const owners = [
    { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
    { archived: false, id: "f-1", name: "Silva", type: OwnerType.FAMILY },
    { archived: true, id: "f-2", name: "Old", type: OwnerType.FAMILY },
  ];
  const { result } = setup(undefined, owners);

  expect(result.current.showOwnerPicker).toBe(true);
  expect(result.current.ownerOptions.map((option) => option.id)).toEqual([
    "u-1",
    "f-1",
  ]);

  act(() => result.current.onOwnerChange("f-1"));

  expect(result.current.ownerId).toBe("f-1");
  expect(result.current.ownerName).toBe("Silva");
  expect(useRoutineRooms).toHaveBeenLastCalledWith({
    ownerId: "f-1",
    ownerType: OwnerType.FAMILY,
  });
});

it("SHOULD hide the owner chips WITH a single owner AND report a read-only list", () => {
  const { result } = setup(undefined, undefined, true);

  expect(result.current.showOwnerPicker).toBe(false);
  expect(result.current.readOnly).toBe(true);
  expect(result.current.ownerName).toBe("routines.form.personal");
});

it("SHOULD open the form for a new room on the phone AND close it", () => {
  const { result } = setup();

  act(() => result.current.onNew());

  expect(result.current.formOpen).toBe(true);

  act(() => result.current.onFormClose());

  expect(result.current.formOpen).toBe(false);

  act(() => result.current.onClose());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD report the loading AND the failed states WHEN the rooms have not come", () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
  jest.mocked(useRoomMutations).mockReturnValue(mutations as never);
  jest
    .mocked(useRoutineRooms)
    .mockReturnValue({ data: undefined, isFetching: true } as never);

  const loading = renderHook(() => useRoomsViewModel());

  expect(loading.result.current.isLoading).toBe(true);
  expect(loading.result.current.isLoadingFailed).toBe(false);
  expect(loading.result.current.rooms).toEqual([]);
  expect(loading.result.current.readOnly).toBe(false);
  expect(useRoutineRooms).toHaveBeenLastCalledWith({
    ownerId: "u-1",
    ownerType: OwnerType.USER,
  });

  jest.mocked(useRoutineRooms).mockReturnValue({
    data: undefined,
    error: new Error("boom"),
    isFetching: false,
  } as never);

  const failed = renderHook(() => useRoomsViewModel());

  expect(failed.result.current.isLoadingFailed).toBe(true);
});

it("SHOULD read the family type of the params AND read no owner id WHEN it is empty", () => {
  setup(undefined, [], false, { ownerId: "", ownerType: "FAMILY" });

  expect(useRoutineRooms).toHaveBeenLastCalledWith({
    ownerId: undefined,
    ownerType: OwnerType.FAMILY,
  });
});

it("SHOULD keep the order just chosen WHILE the reorder is saving", async () => {
  const { result } = setup([room("a", 1), room("b", 2), room("c", 3)]);
  const release: { current?: () => void } = {};

  mutations.reorder.mockReturnValueOnce(
    new Promise<void>((resolve) => {
      release.current = resolve;
    }),
  );

  let pending: Promise<void> = Promise.resolve();

  act(() => {
    pending = result.current.onReorder([
      result.current.rooms[1],
      { ...room("zzz", 9) },
    ]);
  });

  expect(result.current.rooms.map((item) => item.id)).toEqual(["b", "a", "c"]);

  await act(async () => {
    release.current?.();
    await pending;
  });

  expect(result.current.rooms.map((item) => item.id)).toEqual(["a", "b", "c"]);
});

it("SHOULD NOT block an edit WHEN the owner has 50 rooms", () => {
  const many = Array.from({ length: 50 }, (_, index) =>
    room(`r${index}`, index),
  );
  const { result } = setup(many);

  act(() => result.current.onEdit("r1"));

  expect(result.current.limitReached).toBe(false);

  act(() => result.current.onEdit("missing"));

  expect(result.current.editingId).toBe("r1");
});

it("SHOULD NOT save WHEN the list is read-only", async () => {
  const { result } = setup(undefined, undefined, true);

  act(() => result.current.onNameChange("Office"));
  await act(async () => result.current.onSubmit());

  expect(mutations.create).not.toHaveBeenCalled();
});

it("SHOULD keep the form open AND show the refusal WHEN the update fails", async () => {
  const { result } = setup();

  mutations.update.mockRejectedValueOnce(new RoutineRefused("ICON_NOT_FOUND"));
  act(() => result.current.onEdit("a"));
  await act(async () => result.current.onSubmit());

  expect(result.current.formOpen).toBe(true);
  expect(result.current.editingId).toBe("a");
  expect(result.current.formError).toBe("routines.errors.ICON_NOT_FOUND");
});

it("SHOULD do nothing WHEN a delete is confirmed without a request", async () => {
  const { result } = setup();

  await act(async () => result.current.onDeleteConfirm());

  expect(mutations.remove).not.toHaveBeenCalled();
});

it("SHOULD close the form WHEN the room being edited is deleted", async () => {
  const { result } = setup();

  act(() => result.current.onEdit("a"));
  act(() => result.current.onDeleteRequest("a"));
  await act(async () => result.current.onDeleteConfirm());

  expect(result.current.formOpen).toBe(false);
  expect(result.current.editingId).toBeNull();
  expect(result.current.deleting).toBeNull();
});

it("SHOULD keep the confirmation open AND show the refusal WHEN the delete fails", async () => {
  const { result } = setup();

  mutations.remove.mockRejectedValueOnce(new RoutineRefused("ICON_NOT_FOUND"));
  act(() => result.current.onDeleteRequest("b"));
  await act(async () => result.current.onDeleteConfirm());

  expect(result.current.deleting?.id).toBe("b");
  expect(result.current.formError).toBe("routines.errors.ICON_NOT_FOUND");
});

it("SHOULD keep the form of another room open WHEN a different room is deleted", async () => {
  const { result } = setup();

  act(() => result.current.onEdit("a"));
  act(() => result.current.onDeleteRequest("b"));
  await act(async () => result.current.onDeleteConfirm());

  expect(result.current.formOpen).toBe(true);
  expect(result.current.editingId).toBe("a");
});

it("SHOULD name the family WHEN the owner is a family AND label a personal chip as personal", () => {
  const { result } = setup(
    undefined,
    [
      { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
      { archived: false, id: "f-1", name: "Silva", type: OwnerType.FAMILY },
    ],
    false,
    { ownerId: "f-1", ownerType: "FAMILY" },
  );

  expect(result.current.ownerName).toBe("Silva");
  expect(result.current.ownerOptions.map((option) => option.label)).toEqual([
    "routines.form.personal",
    "Silva",
  ]);
});
