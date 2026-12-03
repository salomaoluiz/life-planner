import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import { useClosingNotice } from "./hooks";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    closingLockUseCase: { execute: jest.fn(), uniqueName: "lock" },
    getClosePreviewUseCase: { execute: jest.fn(), uniqueName: "preview" },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({
    data: {
      draft: { step: "PRICES", version: 1 },
      draftUpdatedAt: "2026-12-02T10:00:00.000Z",
      draftUpdatedBy: { id: "u2", name: "Ana" },
    },
  } as never);
});

it("SHOULD open the wizard for 'continue closing'", () => {
  const { result } = renderHook(() => useClosingNotice("p1"));

  act(() => result.current.openWizard());

  expect(router.push).toHaveBeenCalledWith("/stock/purchase-close/p1");
  expect(result.current.draftUpdatedBy).toEqual({ id: "u2", name: "Ana" });
});

it("SHOULD take the lock WITH takeOver after the confirmation AND open the wizard", async () => {
  const { result } = renderHook(() => useClosingNotice("p1"));

  act(() => result.current.startTakeOver());
  expect(result.current.confirming).toBe(true);
  await act(async () => result.current.confirmTakeOver());

  expect(useCases.closingLockUseCase.execute).toHaveBeenCalledWith({
    id: "p1",
    takeOver: true,
  });
  expect(router.push).toHaveBeenCalledWith("/stock/purchase-close/p1");
  expect(result.current.confirming).toBe(false);
});

it("SHOULD keep the confirmation open AND flag the failure WHEN the take over fails, until cancelled", async () => {
  jest
    .mocked(useCases.closingLockUseCase.execute)
    .mockRejectedValueOnce(new Error("x"));
  const { result } = renderHook(() => useClosingNotice("p1"));

  act(() => result.current.startTakeOver());
  await act(async () => result.current.confirmTakeOver());

  expect(result.current.failed).toBe(true);
  expect(router.push).not.toHaveBeenCalled();
  act(() => result.current.cancel());
  expect(result.current.failed).toBe(false);
  expect(result.current.confirming).toBe(false);
});
