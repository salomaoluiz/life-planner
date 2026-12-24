import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutinePreview from "./useRoutinePreview";

jest.mock("@infrastructure/fetcher", () => ({ useQuery: jest.fn() }));
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineNoticesTodayUseCase: { execute: jest.fn() } },
}));

it("SHOULD read the today preview under the routine key", async () => {
  jest.mocked(useQuery).mockReturnValue({ data: { items: [] } } as never);
  jest
    .mocked(useCases.getRoutineNoticesTodayUseCase.execute)
    .mockResolvedValue({ items: [] });

  const { result } = renderHook(() => useRoutinePreview());
  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(result.current.data).toEqual({ items: [] });
  expect(options.cacheKey).toEqual(["routines", "notices-today"]);
  await options.fetch();
  expect(useCases.getRoutineNoticesTodayUseCase.execute).toHaveBeenCalled();
});
