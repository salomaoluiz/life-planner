import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { useRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import { ownersFixture, routineFixture } from "../../../mocks/fixtures";
import useMoveToFamilyViewModel from "./useMoveToFamilyViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    moveRoutineToFamilyUseCase: { execute: jest.fn(), uniqueName: "move" },
  },
}));

const mutate = jest.fn();

function setup(
  mutation: Record<string, unknown> = {},
  tasks: { stockItems: unknown[] }[] = [],
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "r-1" });
  jest.mocked(useOwners).mockReturnValue({
    data: [
      ...ownersFixture,
      { archived: false, id: "f-2", name: "Family Two", type: "FAMILY" },
      { archived: true, id: "f-3", name: "Old", type: "FAMILY" },
    ],
  } as never);
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: { item: routineFixture({ name: "Workout" }), tasks },
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useMoveToFamilyViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the active families AND select the first one", () => {
  const { result } = setup();

  expect(result.current.families.map((family) => family.id)).toEqual([
    "f-1",
    "f-2",
  ]);
  expect(result.current.selected).toBe("f-1");
  expect(result.current.routineName).toBe("Workout");
  expect(result.current.commentCount).toBe(0);
});

it("SHOULD give the comment count of the routine to the confirmation (spec 190)", () => {
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: {
      commentCount: 4,
      item: routineFixture({ name: "Workout" }),
      tasks: [],
    },
  } as never);
  jest.mocked(useOwners).mockReturnValue({ data: ownersFixture } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);

  const { result } = renderHook(() => useMoveToFamilyViewModel());

  expect(result.current.commentCount).toBe(4);
});

it("SHOULD move the routine to the chosen family", () => {
  const { result } = setup();

  act(() => result.current.onFamilyChange("f-2"));
  act(() => result.current.onConfirm());

  expect(mutate).toHaveBeenCalledWith({
    familyId: "f-2",
    id: "r-1",
    locale: "en-US",
  });
});

it("SHOULD refresh the routines AND close WHEN the move succeeded", () => {
  setup({ status: "success" });

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD show the message of a refusal", () => {
  const { result } = setup({ error: new RoutineRefused("ROUTINE_NAME_TAKEN") });

  expect(result.current.errorKey).toBe("routines.errors.ROUTINE_NAME_TAKEN");
});

it("SHOULD say how many tasks carry a goal WHEN the move is refused (spec 191)", () => {
  const { result } = setup({
    error: new RoutineRefused("GOAL_PERSONAL_ONLY", { taskCount: 2 }, "MOVE"),
  });

  expect(result.current.errorKey).toBe("routines.goal.moveBlocked");
  expect(result.current.errorParams).toEqual({ n: 2 });
});

it("SHOULD run the move through its use case", async () => {
  const { useCases } = jest.requireMock("@application/useCases");

  setup();
  const { fetch } = jest.mocked(useMutation).mock.calls[0][0];

  await fetch({ familyId: "f-1", id: "r-1" });

  expect(useCases.moveRoutineToFamilyUseCase.execute).toHaveBeenCalledWith({
    familyId: "f-1",
    id: "r-1",
  });
});

it("SHOULD NOT move WHEN the routine is not loaded AND show an empty name", () => {
  const { result } = setup();

  jest.mocked(useRoutineQuery).mockReturnValue({ data: undefined } as never);
  const empty = renderHook(() => useMoveToFamilyViewModel());

  act(() => empty.result.current.onConfirm());

  expect(mutate).not.toHaveBeenCalled();
  expect(empty.result.current.routineName).toBe("");
  expect(result.current.routineName).toBe("Workout");
});

it("SHOULD select nothing WHEN there is no family", () => {
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({ data: undefined } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);
  const { result } = renderHook(() => useMoveToFamilyViewModel());

  expect(result.current.selected).toBe("");
  expect(result.current.families).toEqual([]);
});

describe("stock links (spec 186 FR 24)", () => {
  it("SHOULD say the links are matched by name only WHEN a task takes items out of the stock", () => {
    expect(setup({}, []).result.current.hasStockLinks).toBe(false);
    expect(setup({}, [{ stockItems: [] }]).result.current.hasStockLinks).toBe(
      false,
    );
    expect(setup({}, [{ stockItems: [{}] }]).result.current.hasStockLinks).toBe(
      true,
    );
  });

  it("SHOULD hand the dropped links to the detail WHEN the move cleared some", () => {
    const cleared = [
      { itemName: "Dog food", taskId: "t-1", taskName: "Feed the dog" },
      { itemName: "Leash", taskId: "t-2", taskName: "Walk" },
    ];
    setup({
      data: { roomsCleared: 0, stockLinksCleared: cleared },
      status: "success",
    });

    const { result: after } = renderHook(() => ({
      flash: useRoutineFlash(),
    }));

    expect(after.current.flash.flash).toEqual({
      count: 2,
      message: "routines.toast.stockCleared",
      stockCleared: cleared,
    });
  });
});
