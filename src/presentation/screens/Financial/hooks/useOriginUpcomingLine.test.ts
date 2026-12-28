import { renderHook } from "@tests";

import InboxListDTO from "@application/dto/financial/InboxListDTO";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";

import useOriginUpcomingLine from "./useOriginUpcomingLine";

const mockOpenModal = jest.fn();

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ openModal: mockOpenModal }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialInboxItemsUseCase: { execute: jest.fn(), uniqueName: "inbox" },
  },
}));

const query = new UseQueryFixture<InboxListDTO>();
const origin = {
  amount: 800000,
  color: null,
  count: 2,
  current: { inboxItemId: null, month: "2026-12", state: "RECORDED" as const },
  estimated: false,
  firstMonth: "2027-01",
  icon: null,
  lastMonth: "2027-02",
  name: "Car",
  next: { amount: 400000, date: "2027-01-10T03:00:00.000Z", key: "k-1" },
  originId: "fin-1",
  ownerId: "user-id",
  source: "FINANCING" as const,
};

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  jest
    .mocked(useOwners)
    .mockReturnValue({ data: [{ archived: false, id: "user-id" }] } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

it("SHOULD count every upcoming item (the detail already shows the month item) AND open the modal on the origin", () => {
  query.withData(
    new InboxListDTO({ count: 0, items: [], upcomingOrigins: [origin] }),
  );

  const { result } = renderHook(() =>
    useOriginUpcomingLine("FINANCING", "fin-1"),
  );

  expect(result.current.line?.count).toBe(2);

  result.current.onOpen();

  expect(mockOpenModal).toHaveBeenCalledWith("inbox_upcoming", {
    originId: "fin-1",
    source: "FINANCING",
  });
});

it("SHOULD fetch the inbox of the owners AND expose it", async () => {
  const inbox = new InboxListDTO({ count: 0, items: [], upcomingOrigins: [] });
  const execute = jest.mocked(useCases.getFinancialInboxItemsUseCase.execute);
  let fetchFn: (() => Promise<unknown>) | undefined;

  query.withData(inbox);
  jest.mocked(useQuery).mockImplementation(((options: {
    fetch: () => Promise<unknown>;
  }) => {
    fetchFn = options.fetch;

    return query.build();
  }) as never);
  execute.mockResolvedValueOnce(inbox);

  const { result } = renderHook(() =>
    useOriginUpcomingLine("FINANCING", "fin-1"),
  );

  await fetchFn?.();

  expect(execute).toHaveBeenCalledWith({ ownerIds: ["user-id"] });
  expect(result.current.inbox).toBe(inbox);
});

it("SHOULD have no line for another origin or without upcoming items", () => {
  query.withData(
    new InboxListDTO({ count: 0, items: [], upcomingOrigins: [origin] }),
  );

  const { result } = renderHook(() => useOriginUpcomingLine("GOAL", "fin-1"));

  expect(result.current.line).toBeNull();
});

it("SHOULD have no line while the owners are loading", () => {
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);

  const { result } = renderHook(() =>
    useOriginUpcomingLine("FINANCING", "fin-1"),
  );

  expect(result.current.line).toBeNull();
  expect(result.current.inbox).toBeUndefined();
});
