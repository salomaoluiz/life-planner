import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { InvestmentReviews } from "@domain/entities/investment/ReviewEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { resetInvestmentOwnerFilter } from "@screens/Investment/hooks/useInvestmentOwnerFilter";

import { makeReviews } from "../mocks/fixtures";
import useReviewsViewModel from "./useReviewsViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentReviewsUseCase: { execute: jest.fn(), uniqueName: "get" },
    postponeInvestmentReviewUseCase: { execute: jest.fn(), uniqueName: "post" },
    undoPostponeInvestmentReviewUseCase: {
      execute: jest.fn(),
      uniqueName: "undo",
    },
  },
}));

const personal = new OwnerDTO({
  id: "user-id",
  name: "Alice Test",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  id: "family-1",
  name: "Test Family",
  type: OwnerType.FAMILY,
});
const archived = new OwnerDTO({
  archived: true,
  id: "family-2",
  name: "Old Family",
  type: OwnerType.FAMILY,
});
const query = new UseQueryFixture<InvestmentReviews>();
const postpone = new UseMutationFixture();
const undo = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  resetInvestmentOwnerFilter();
  query.reset().withData(makeReviews());
  postpone.reset();
  undo.reset();
  jest.mocked(useOwners).mockReturnValue({ data: [personal, family] } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "undo" ? undo.build() : postpone.build()) as never);
});

describe("useReviewsViewModel", () => {
  it("SHOULD ask for one owner WHILE the filter is All with several owners", () => {
    const { result } = renderHook(() => useReviewsViewModel());

    expect(result.current.needsOwner).toBe(true);
    expect(result.current.ownerId).toBeUndefined();
  });

  it("SHOULD use the only owner WHEN the user has just one", () => {
    jest.mocked(useOwners).mockReturnValue({ data: [personal] } as never);

    const { result } = renderHook(() => useReviewsViewModel());

    expect(result.current.needsOwner).toBe(false);
    expect(result.current.ownerId).toBe("user-id");
  });

  it("SHOULD read the section of the chosen owner AND shape the featured badge, the dots AND the flags", () => {
    const { result } = renderHook(() => useReviewsViewModel());

    act(() => result.current.onOwnerFilterChange("user-id"));

    expect(result.current.ownerId).toBe("user-id");
    expect(result.current.badge).toMatchObject({ count: 3, tone: "expense" });
    expect(result.current.agenda).toHaveLength(2);
    expect(result.current.isDisabled).toBe(false);
    expect(result.current.isEmpty).toBe(false);
    expect(result.current.months).toBe(6);
    expect(result.current.monthNames("en-US")).toHaveLength(6);
    expect(result.current.windowTotalDays).toBeGreaterThan(170);
  });

  it("SHOULD flag the disabled state, the empty owner, the loading AND the error", () => {
    const { result } = renderHook(() => useReviewsViewModel());

    act(() => result.current.onOwnerFilterChange("user-id"));
    query.reset().withData(
      makeReviews({
        featured: null,
        settings: { enabled: false, ownerId: "user-id", windowMonths: 6 },
      }),
    );
    expect(
      renderHook(() => useReviewsViewModel()).result.current.isDisabled,
    ).toBe(true);

    query.reset().withData(
      makeReviews({
        counts: { dueToday: 0, neverReviewed: 0, overdue: 0, total: 0 },
        featured: null,
      }),
    );
    expect(renderHook(() => useReviewsViewModel()).result.current.isEmpty).toBe(
      true,
    );

    query.reset();
    expect(
      renderHook(() => useReviewsViewModel()).result.current.isLoading,
    ).toBe(true);

    query.reset();
    query.value.status = "error";
    expect(renderHook(() => useReviewsViewModel()).result.current.isError).toBe(
      true,
    );
  });

  it("SHOULD open the modals, the asset AND refetch on retry", async () => {
    const { result } = renderHook(() => useReviewsViewModel());

    act(() => result.current.onOwnerFilterChange("user-id"));
    act(() => result.current.onReview("asset-1"));
    act(() => result.current.onSettings());
    act(() => result.current.onOpenAsset("asset-1"));
    await act(async () => result.current.onRetry());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_review",
      {
        assetId: "asset-1",
        ownerId: "user-id",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_review_settings",
      { ownerId: "user-id" },
    );
    expect(router.push).toHaveBeenCalledWith("/investments/asset/asset-1");
    expect(query.value.refetch).toHaveBeenCalledTimes(1);
  });

  it("SHOULD postpone, show the undo toast AND undo", () => {
    const { rerender, result } = renderHook(() => useReviewsViewModel());

    act(() => result.current.onOwnerFilterChange("user-id"));
    act(() => result.current.onPostpone("asset-1"));
    expect(postpone.value.mutate).toHaveBeenCalledWith({ assetId: "asset-1" });

    postpone.value.status = "success";
    postpone.value.data = {
      nextReviewOn: "2026-12-11",
      undoUntil: "x",
    } as never;
    rerender({});

    expect(result.current.toast).toEqual({
      assetId: "asset-1",
      date: "2026-12-11",
      name: "HGLG11",
    });
    expect(invalidateInvestments).toHaveBeenCalled();

    act(() => result.current.onUndo());
    expect(undo.value.mutate).toHaveBeenCalledWith("asset-1");

    undo.value.status = "success";
    rerender({});
    expect(result.current.toast).toBeUndefined();
  });

  it("SHOULD refuse writes on an archived family AND hide the toast", () => {
    jest
      .mocked(useOwners)
      .mockReturnValue({ data: [personal, family, archived] } as never);

    const { result } = renderHook(() => useReviewsViewModel());

    act(() => result.current.onOwnerFilterChange("family-2"));
    act(() => result.current.onReview("asset-1"));

    expect(result.current.readOnlyScope.readOnly).toBe(true);
    expect(modalNavigation.openModal).not.toHaveBeenCalled();
    act(() => result.current.onToastHide());
    expect(result.current.toast).toBeUndefined();
  });
});
