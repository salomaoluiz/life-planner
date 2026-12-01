import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import { asyncStorage } from "@infrastructure/storage";

import useTodaySummaryViewModel, {
  DISMISS_KEY,
  localDay,
} from "./useTodaySummaryViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher", () => ({ useQuery: jest.fn() }));
jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getNotificationsUseCase: { execute: jest.fn(), uniqueName: "get" },
  },
}));

const execute = jest.mocked(useCases.getNotificationsUseCase.execute);
const notice = {
  createdAt: new Date().toISOString(),
  id: "n-1",
  items: [
    {
      dueDate: localDay(),
      route: "/r",
      snapshot: { description: "Iogurte natural" },
      state: "DUE_TODAY" as const,
      type: "STOCK_EXPIRING" as const,
    },
  ],
  kind: "SUMMARY" as const,
  localDate: localDay(),
  readAt: null,
  title: "Hoje: 1 aviso",
};

function setup(items: unknown[] = [notice]) {
  jest
    .mocked(useQuery)
    .mockReturnValue({ data: { items, nextCursor: null } } as never);

  return renderHook(() => useTodaySummaryViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(asyncStorage.getString).mockReturnValue(null);
});

it("SHOULD format the local day as YYYY-MM-DD", () => {
  expect(localDay(new Date(2026, 10, 3))).toBe("2026-11-03");
});

it("SHOULD expose today's unread summary", () => {
  const { result } = setup();

  expect(result.current.summary?.id).toBe("n-1");
});

it("SHOULD read the first page of the unread notices AND fall back to none WHEN the API fails", async () => {
  setup();

  const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

  execute.mockResolvedValueOnce({ items: [notice], nextCursor: null } as never);
  expect(await fetch()).toEqual({ items: [notice], nextCursor: null });
  expect(execute).toHaveBeenCalledWith({ unread: true });

  execute.mockRejectedValueOnce(new Error("offline"));
  expect(await fetch()).toEqual({ items: [], nextCursor: null });
});

it("SHOULD open the notice in the center WHEN 'Ver resumo' is pressed", () => {
  const { result } = setup();

  act(() => result.current.onOpen());

  expect(router.push).toHaveBeenCalledWith({
    params: { notice: "n-1" },
    pathname: "/notifications",
  });
});

it("SHOULD hide the card on this device AND remember the notice WHEN dismissed", () => {
  const { result } = setup();

  act(() => result.current.onDismiss());

  expect(asyncStorage.setString).toHaveBeenCalledWith(DISMISS_KEY, "n-1");
  expect(result.current.summary).toBeUndefined();
});

it("SHOULD stay hidden WHEN this notice was dismissed before", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue("n-1");

  const { result } = setup();

  expect(result.current.summary).toBeUndefined();
});

it("SHOULD do nothing on open or dismiss WHEN there is no summary", () => {
  const { result } = setup([]);

  act(() => {
    result.current.onOpen();
    result.current.onDismiss();
  });

  expect(result.current.summary).toBeUndefined();
  expect(router.push).not.toHaveBeenCalled();
  expect(asyncStorage.setString).not.toHaveBeenCalled();
});

it("SHOULD show no card WHEN the query has no data yet", () => {
  jest.mocked(useQuery).mockReturnValue({ data: undefined } as never);

  const { result } = renderHook(() => useTodaySummaryViewModel());

  expect(result.current.summary).toBeUndefined();
});
