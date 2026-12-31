import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutinePersonReport from "./useRoutinePersonReport";
import useRoutineReport from "./useRoutineReport";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getRoutinePersonReportUseCase: { execute: jest.fn() },
    getRoutineReportUseCase: { execute: jest.fn() },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the report by period, start AND owner AND keep the previous data (spec 183)", async () => {
  renderHook(() =>
    useRoutineReport({ ownerId: "f-1", period: "MONTH", start: "2026-11-01" }),
  );

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual([
    "routines",
    "report",
    "MONTH",
    "2026-11-01",
    "f-1",
  ]);
  expect(call.keepPreviousData).toBe(true);

  await call.fetch();

  expect(useCases.getRoutineReportUseCase.execute).toHaveBeenCalledWith({
    ownerId: "f-1",
    period: "MONTH",
    start: "2026-11-01",
  });
});

it("SHOULD key the person report with the filter AND honour enabled (spec 183)", async () => {
  renderHook(() =>
    useRoutinePersonReport({
      enabled: false,
      filter: "MISSED",
      period: "WEEK",
      userKey: "u-1",
    }),
  );

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.enabled).toBe(false);
  expect(call.cacheKey).toEqual([
    "routines",
    "report",
    "person",
    "u-1",
    "WEEK",
    "current",
    "ALL",
    "MISSED",
  ]);

  await call.fetch();

  expect(useCases.getRoutinePersonReportUseCase.execute).toHaveBeenCalledWith({
    filter: "MISSED",
    ownerId: undefined,
    period: "WEEK",
    start: undefined,
    userKey: "u-1",
  });
});
