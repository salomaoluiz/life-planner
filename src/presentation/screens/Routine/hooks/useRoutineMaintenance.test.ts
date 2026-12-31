import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineMaintenance from "./useRoutineMaintenance";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineMaintenanceUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the list by owner AND room, with every owner and room as the default", async () => {
  renderHook(() => useRoutineMaintenance({}));
  renderHook(() =>
    useRoutineMaintenance({ enabled: false, ownerId: "fam-1", roomId: "NONE" }),
  );

  const calls = jest.mocked(useQuery).mock.calls;

  expect(calls[0][0].cacheKey).toEqual([
    "routineRooms",
    "maintenance",
    "all",
    "all",
  ]);
  expect(calls[1][0].cacheKey).toEqual([
    "routineRooms",
    "maintenance",
    "fam-1",
    "NONE",
  ]);
  expect(calls[1][0].enabled).toBe(false);

  await calls[1][0].fetch();

  expect(useCases.getRoutineMaintenanceUseCase.execute).toHaveBeenCalledWith({
    ownerId: "fam-1",
    roomId: "NONE",
  });
});
