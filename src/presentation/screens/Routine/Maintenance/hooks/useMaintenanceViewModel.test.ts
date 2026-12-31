import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useRoutineMaintenance from "@screens/Routine/hooks/useRoutineMaintenance";

import { maintenanceFixture } from "../mocks/maintenance.fixtures";
import { MaintenanceRowUI } from "../models/maintenanceRows";
import useMaintenanceViewModel from "./useMaintenanceViewModel";

const mockUi = {
  ownerId: "ALL",
  roomId: "ALL",
  setOwnerId: jest.fn(),
  setRoomId: jest.fn(),
};

jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineMaintenance");
jest.mock("@screens/Routine/hooks/useOccurrenceMutations", () => ({
  __esModule: true,
  default: () => ({ dismissToast: jest.fn(), toast: null }),
}));
jest.mock("@screens/Routine/hooks/useMinuteClock", () => ({
  __esModule: true,
  default: () => ({ minutes: 13 * 60, today: "2026-12-24" }),
}));
jest.mock("./useMaintenanceUiState", () => ({
  __esModule: true,
  default: () => mockUi,
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
}));
jest.mock("@application/useCases", () => ({
  useCases: { getRoutinesUseCase: { execute: jest.fn() } },
}));

const owners = [
  { archived: false, id: "u-1", name: "Ana", type: OwnerType.USER },
  { archived: false, id: "f-1", name: "Family One", type: OwnerType.FAMILY },
];

function firstRow(
  result: ReturnType<typeof setup>["result"],
): MaintenanceRowUI {
  return result.current.sections[0].rows[0];
}

function setup(
  data: null | ReturnType<typeof maintenanceFixture> = maintenanceFixture(),
  options: {
    error?: unknown;
    isFetching?: boolean;
    owners?: unknown;
    profile?: unknown;
    refetch?: jest.Mock;
  } = {},
) {
  jest.mocked(useUser).mockReturnValue({
    data: {
      profile: "profile" in options ? options.profile : { id: "u-1" },
    },
  } as never);
  jest.mocked(useOwners).mockReturnValue({
    data: "owners" in options ? options.owners : owners,
  } as never);
  jest.mocked(useRoutineMaintenance).mockReturnValue({
    data: data ?? undefined,
    error: options.error ?? null,
    isFetching: options.isFetching ?? false,
    refetch: options.refetch ?? jest.fn(),
  } as never);
  jest.mocked(useQuery).mockReturnValue({
    data: {
      items: [
        { id: "r-1", name: "Home", owner: { id: "f-1" }, readOnly: false },
        { id: "r-2", name: "Mine", owner: { id: "u-1" }, readOnly: false },
        { id: "r-3", name: "Old", owner: { id: "f-1" }, readOnly: true },
      ],
    },
  } as never);

  return renderHook(() => useMaintenanceViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockUi.ownerId = "ALL";
  mockUi.roomId = "ALL";
});

afterEach(() => jest.useRealTimers());

it("SHOULD build the sections AND the chips of the owners and the rooms", () => {
  const { result } = setup();

  expect(result.current.sections.map((section) => section.key)).toEqual([
    "overdue",
    "soon",
    "later",
  ]);
  expect(result.current.ownerChips.map((chip) => chip.value)).toEqual([
    "ALL",
    "u-1",
    "f-1",
  ]);
  expect(result.current.roomChips.map((chip) => chip.id)).toEqual([
    "ALL",
    "room-1",
    "room-2",
    "NONE",
  ]);
  expect(useRoutineMaintenance).toHaveBeenCalledWith({ ownerId: undefined });
});

it("SHOULD read the maintenance of the chosen owner AND keep one room on the client", () => {
  mockUi.ownerId = "f-1";
  mockUi.roomId = "room-2";
  const { result } = setup();

  expect(useRoutineMaintenance).toHaveBeenCalledWith({ ownerId: "f-1" });
  expect(result.current.sections.map((section) => section.key)).toEqual([
    "soon",
  ]);
  expect(result.current.roomFilter).toBe("room-2");
});

it("SHOULD fall back to every room WHEN the saved room is gone", () => {
  mockUi.roomId = "room-9";
  const { result } = setup();

  expect(result.current.roomFilter).toBe("ALL");
});

it("SHOULD open Mark done with the routine, the task AND the open date", () => {
  const { result } = setup();

  act(() => result.current.onMarkDone(firstRow(result)));

  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_mark_done", {
    dueDate: "2026-11-12",
    routineId: "r-1",
    taskId: "t-1",
  });
});

it("SHOULD push the menu entries one tick after the menu closed", () => {
  const { result } = setup();
  const row = firstRow(result);

  act(() => {
    result.current.onSkip(row);
    result.current.onEdit(row);
    result.current.onViewHistory(row);
    result.current.onOpenRoutine(row);
  });
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  act(() => jest.runOnlyPendingTimers());

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_skip",
    expect.objectContaining({ dueDate: "2026-11-12", taskId: "t-1" }),
  );
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_task_form", {
    id: "t-1",
    routineId: "r-1",
  });
  expect(router.push).toHaveBeenCalledWith("/routines/tasks/t-1/history");
  expect(router.push).toHaveBeenCalledWith("/routines/detail/r-1");
});

it("SHOULD open Rooms for the personal owner OR the chosen family", () => {
  const { result } = setup();

  act(() => result.current.onRooms());
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith("routines_rooms", {
    ownerId: "u-1",
    ownerType: OwnerType.USER,
  });

  mockUi.ownerId = "f-1";
  const family = setup();

  act(() => family.result.current.onRooms());
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith("routines_rooms", {
    ownerId: "f-1",
    ownerType: OwnerType.FAMILY,
  });
});

it("SHOULD list the writable routines of the chosen owner AND open the task form with maintenance on", () => {
  mockUi.ownerId = "f-1";
  const { result } = setup();

  act(() => result.current.onNew());

  expect(result.current.newSheet.open).toBe(true);
  expect(result.current.newSheet.options).toEqual([
    { label: "Home", value: "r-1" },
  ]);

  act(() => result.current.newSheet.onContinue());
  act(() => jest.runOnlyPendingTimers());

  expect(result.current.newSheet.open).toBe(false);
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_task_form", {
    maintenance: "ON",
    routineId: "r-1",
  });
});

it("SHOULD open the Home maintenance template AND the routine form from the sheet", () => {
  const { result } = setup();

  act(() => result.current.onUseTemplate());
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_new", {
    presetKey: "HOME_MAINTENANCE",
  });

  act(() => result.current.newSheet.onCreateRoutine());
  act(() => jest.runOnlyPendingTimers());
  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_new");
});

it("SHOULD say it is empty WHEN no task is maintenance AND say a room has none", () => {
  const empty = maintenanceFixture({
    counts: { later: 0, overdue: 0, soon: 0 },
    sections: { later: [], overdue: [], soon: [] },
  });
  const { result } = setup(empty);

  expect(result.current.emptyAll).toBe(true);

  mockUi.roomId = "NONE";
  const filtered = setup();

  expect(filtered.result.current.isEmptyFiltered).toBe(false);
});

it("SHOULD ignore Mark done AND Skip WHEN the row has no open date", () => {
  const { result } = setup();
  const row = { ...firstRow(result), dueDate: null };

  act(() => {
    result.current.onMarkDone(row);
    result.current.onSkip(row);
  });
  act(() => jest.runOnlyPendingTimers());

  expect(modalNavigation.openModal).not.toHaveBeenCalled();
});

it("SHOULD flag the read-only rows", () => {
  expect(setup().result.current.anyReadOnly).toBe(false);

  const base = maintenanceFixture();
  const readOnly = maintenanceFixture({
    sections: {
      ...base.sections,
      overdue: base.sections.overdue.map((item) => ({
        ...item,
        readOnly: true,
      })),
    },
  });

  expect(setup(readOnly).result.current.anyReadOnly).toBe(true);
});

it("SHOULD expose the loading AND the error states WHEN there is no data", () => {
  const loading = setup(null, { isFetching: true });

  expect(loading.result.current.isLoading).toBe(true);
  expect(loading.result.current.errorKey).toBeUndefined();
  expect(loading.result.current.sections).toEqual([]);
  expect(loading.result.current.roomChips).toEqual([]);
  expect(loading.result.current.emptyAll).toBe(false);
  expect(loading.result.current.isEmptyFiltered).toBe(false);

  const failed = setup(null, { error: new Error("boom") });

  expect(failed.result.current.errorKey).toBe("routines.maintenance.error");
});

it("SHOULD refetch on retry", async () => {
  const refetch = jest.fn();
  const { result } = setup(null, { refetch });

  await act(async () => result.current.onRetry());

  expect(refetch).toHaveBeenCalled();
});

it("SHOULD have no owner chips AND no Rooms owner WHEN there are no owners", () => {
  const { result } = setup(null, { owners: undefined, profile: undefined });

  expect(result.current.ownerChips).toEqual([]);

  act(() => result.current.onRooms());

  expect(modalNavigation.openModal).not.toHaveBeenCalled();
});

it("SHOULD sort the families by archived first AND name AND skip the personal chip WHEN there is none", () => {
  const { result } = setup(null, {
    owners: [
      { archived: true, id: "f-3", name: "Old", type: OwnerType.FAMILY },
      { archived: false, id: "f-2", name: "Zed", type: OwnerType.FAMILY },
      { archived: false, id: "f-1", name: "Amy", type: OwnerType.FAMILY },
    ],
  });

  expect(result.current.ownerChips.map((chip) => chip.value)).toEqual([
    "ALL",
    "f-1",
    "f-2",
    "f-3",
  ]);
});

it("SHOULD only continue from the sheet WHEN a routine can be picked", () => {
  mockUi.ownerId = "f-1";
  const { result } = setup();

  act(() => result.current.onNew());
  act(() => result.current.newSheet.onChange("r-2"));

  expect(result.current.newSheet.value).toBe("r-2");

  act(() => result.current.newSheet.onClose());

  expect(result.current.newSheet.open).toBe(false);
});

it("SHOULD NOT continue WHEN there is no writable routine", () => {
  const { result } = setup();

  jest.mocked(useQuery).mockReturnValue({ data: undefined } as never);
  const empty = renderHook(() => useMaintenanceViewModel());

  act(() => empty.result.current.newSheet.onContinue());

  expect(empty.result.current.newSheet.options).toEqual([]);
  expect(modalNavigation.openModal).not.toHaveBeenCalled();
  expect(result.current.newSheet.options).toHaveLength(2);
});

it("SHOULD open the Home maintenance template from the sheet one tick later", () => {
  const { result } = setup();

  act(() => result.current.newSheet.onUseTemplate());
  act(() => jest.runOnlyPendingTimers());

  expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_new", {
    presetKey: "HOME_MAINTENANCE",
  });
});
