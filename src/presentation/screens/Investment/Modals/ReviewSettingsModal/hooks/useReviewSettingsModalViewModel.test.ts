import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeReviews } from "@screens/Investment/Reviews/mocks/fixtures";

import useReviewSettingsModalViewModel from "./useReviewSettingsModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentReviewsUseCase: { execute: jest.fn(), uniqueName: "r" },
    getNotificationPreferencesUseCase: { execute: jest.fn(), uniqueName: "p" },
    setInvestmentReviewSettingsUseCase: {
      execute: jest.fn(),
      uniqueName: "set",
    },
    updateNotificationPreferencesUseCase: {
      execute: jest.fn(),
      uniqueName: "up",
    },
  },
}));

const reviews = new UseQueryFixture<unknown>();
const preferences = new UseQueryFixture<unknown>();
const save = new UseMutationFixture();
const savePreference = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  reviews.reset().withData(makeReviews());
  preferences.reset().withData({ types: { INVESTMENT_REVIEW_DUE: true } });
  save.reset();
  savePreference.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ ownerId: "user-id" });
  jest.mocked(useOwners).mockReturnValue({
    data: [
      new OwnerDTO({ id: "user-id", name: "Alice", type: OwnerType.USER }),
    ],
  } as never);
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("preferences-quiet")
        ? preferences.build()
        : reviews.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "set"
        ? save.build()
        : savePreference.build()) as never);
});

describe("useReviewSettingsModalViewModel", () => {
  it("SHOULD start from the saved settings AND preview the agenda", () => {
    const { result } = renderHook(() => useReviewSettingsModalViewModel());

    expect(result.current.enabled).toBe(true);
    expect(result.current.months).toBe(6);
    expect(result.current.reminder).toBe(true);
    expect(result.current.assets).toBe(2);
    expect(result.current.averageDays).toBeGreaterThan(80);
    expect(result.current.perMonth).toBeCloseTo(0.3, 1);
    expect(result.current.owner?.id).toBe("user-id");
  });

  it("SHOULD pick a preset window AND a custom one between 1 and 24", () => {
    const { result } = renderHook(() => useReviewSettingsModalViewModel());

    act(() => result.current.onMonthsChange(12));
    expect(result.current.months).toBe(12);

    act(() => result.current.onOtherChange("9"));
    expect(result.current.months).toBe(9);
    expect(result.current.otherInvalid).toBe(false);

    act(() => result.current.onOtherChange("30"));
    expect(result.current.months).toBe(9);
    expect(result.current.otherInvalid).toBe(true);
    act(() => result.current.onSave());
    expect(save.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD save the settings AND the reminder preference separately", () => {
    const { result } = renderHook(() => useReviewSettingsModalViewModel());

    act(() => result.current.onEnabledChange(true));
    act(() => result.current.onMonthsChange(3));
    act(() => result.current.onReminderChange(false));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      enabled: true,
      ownerId: "user-id",
      windowMonths: 3,
    });
    expect(savePreference.value.mutate).toHaveBeenCalledWith({
      types: { INVESTMENT_REVIEW_DUE: false },
    });
  });

  it("SHOULD not touch the preference WHEN the reminder did not change AND close after saving", () => {
    const { rerender, result } = renderHook(() =>
      useReviewSettingsModalViewModel(),
    );

    act(() => result.current.onSave());
    expect(savePreference.value.mutate).not.toHaveBeenCalled();

    save.value.status = "success";
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD flag the loading AND the not found states", () => {
    reviews.reset();
    reviews.value.isFetching = true;
    expect(
      renderHook(() => useReviewSettingsModalViewModel()).result.current
        .isLoading,
    ).toBe(true);

    reviews.reset().withError();
    expect(
      renderHook(() => useReviewSettingsModalViewModel()).result.current
        .isNotFound,
    ).toBe(true);
  });
});
