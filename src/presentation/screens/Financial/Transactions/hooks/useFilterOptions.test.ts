import { renderHook } from "@tests";
import queryName from "@tests/queryName";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useFilterOptions from "./useFilterOptions";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialAccountsUseCase: { execute: jest.fn(), uniqueName: "accounts" },
    getFinancialCategoriesUseCase: {
      execute: jest.fn(),
      uniqueName: "categories",
    },
    getFinancialCreditCardsUseCase: { execute: jest.fn(), uniqueName: "cards" },
    getFinancialTagsUseCase: { execute: jest.fn(), uniqueName: "tags" },
    getTripsUseCase: { execute: jest.fn(), uniqueName: "trips" },
  },
}));

const data: Record<string, unknown[]> = {
  accounts: [{ id: "a1", name: "Checking", status: "ARCHIVED" }],
  cards: [{ id: "k1", status: "ACTIVE", title: "Main card" }],
  categories: [
    { id: "c1", name: "Market", status: "ARCHIVED", type: "EXPENSE" },
  ],
  tags: [{ id: "t1", name: "fixo" }],
  travel: [{ id: "trip-1", name: "Lisbon" }],
};

beforeEach(() => {
  jest.clearAllMocks();
  jest
    .mocked(useCases.getTripsUseCase.execute)
    .mockResolvedValue({ items: [] } as never);
  jest.mocked(useQuery).mockImplementation(((options: {
    cacheKey: string[];
    enabled?: boolean;
    fetch: () => Promise<unknown>;
  }) => {
    options.fetch();

    return { data: data[queryName(options.cacheKey)], error: null };
  }) as never);
});

it("SHOULD name the sources, categories and tags of the owners", () => {
  const { result } = renderHook(() => useFilterOptions(["o1"], true));

  expect(result.current.sources).toEqual([
    { archived: true, id: "a1", kind: "ACCOUNT", name: "Checking" },
    { archived: false, id: "k1", kind: "CARD", name: "Main card" },
  ]);
  expect(result.current.categories[0]).toMatchObject({
    archived: true,
    id: "c1",
  });
  expect(result.current.tags).toHaveLength(1);
  expect(result.current.trips).toEqual([{ id: "trip-1", name: "Lisbon" }]);
  expect(useCases.getFinancialAccountsUseCase.execute).toHaveBeenCalledWith([
    "o1",
  ]);
});

it("SHOULD stay disabled without owners or when not asked", () => {
  renderHook(() => useFilterOptions([], true));
  renderHook(() => useFilterOptions(["o1"], false));

  const enabled = jest
    .mocked(useQuery)
    .mock.calls.map(([options]) => (options as { enabled?: boolean }).enabled);

  expect(enabled.every((value) => value === false)).toBe(true);
});

it("SHOULD list the current trips first, then the past ones, cancelled last (spec 144 rule 21)", async () => {
  function items(statuses: string[]) {
    return {
      items: statuses.map((status, index) => ({
        id: `${status}-${index}`,
        name: status,
        status,
      })),
    };
  }

  jest
    .mocked(useCases.getTripsUseCase.execute)
    .mockImplementation((async (params: { group: string }) =>
      params.group === "CURRENT"
        ? items(["PLANNING", "IDEA", "IN_PROGRESS"])
        : items(["IDEA", "CANCELLED", "DONE"])) as never);

  renderHook(() => useFilterOptions(["o1"], true));

  const tripQuery = jest
    .mocked(useQuery)
    .mock.calls.map(
      ([options]) =>
        options as { cacheKey: string[]; fetch: () => Promise<unknown> },
    )
    .find((options) => options.cacheKey.includes("filterTrips"));

  // Spec 164 FR 23: ideas are never offered by the finance trip pickers.
  await expect(tripQuery?.fetch()).resolves.toEqual([
    { id: "PLANNING-0", name: "PLANNING" },
    { id: "IN_PROGRESS-2", name: "IN_PROGRESS" },
    { id: "DONE-2", name: "DONE" },
    { id: "CANCELLED-1", name: "CANCELLED" },
  ]);
});
