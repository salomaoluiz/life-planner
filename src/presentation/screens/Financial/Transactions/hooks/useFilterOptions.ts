import { useMemo } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import TagDTO from "@application/dto/financial/TagDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { TripGroup, TripStatus } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import { localToday } from "@screens/Travel/models/tripDates";

import { PickerCategory } from "../models/categoryPicker";

export interface SourceOption {
  archived: boolean;
  // Cards only: the invoice a purchase lands on follows it (spec 047 FR 30).
  closingDay?: number;
  currency: CurrencyCode;
  id: string;
  kind: "ACCOUNT" | "CARD";
  name: string;
  // The owner (Personal or a family) the account or card belongs to.
  ownerId: string;
}

export interface TripOption {
  id: string;
  name: string;
}

// What the Filters modal and the active-filter chips need to name an id (spec 045 FR 11, 18): accounts,
// cards, categories and tags of the owners. They share the cache keys of the transaction form.
function useFilterOptions(ownerIds: string[], enabled: boolean) {
  const on = enabled && ownerIds.length > 0;
  const accounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw(),
    enabled: on,
    fetch: async () => useCases.getFinancialAccountsUseCase.execute(ownerIds),
  });
  const cards = useQuery<CreditCardDTO[]>({
    cacheKey: financeKeys.creditCards.raw(),
    enabled: on,
    fetch: async () =>
      useCases.getFinancialCreditCardsUseCase.execute(ownerIds),
  });
  const categories = useQuery<CategoryDTO[]>({
    cacheKey: financeKeys.categories.raw(),
    enabled: on,
    fetch: async () => useCases.getFinancialCategoriesUseCase.execute(ownerIds),
  });
  const tags = useQuery<TagDTO[]>({
    cacheKey: financeKeys.tags.raw(),
    enabled: on,
    fetch: async () => useCases.getFinancialTagsUseCase.execute(ownerIds),
  });

  // Spec 144 rule 21: the trips the caller reads, current first, past, cancelled last.
  const trips = useQuery<TripOption[]>({
    cacheKey: travelKeys.filterTrips(),
    enabled: on,
    fetch: async () => {
      const today = localToday();
      const [current, past] = await Promise.all([
        useCases.getTripsUseCase.execute({ group: TripGroup.CURRENT, today }),
        useCases.getTripsUseCase.execute({
          group: TripGroup.PAST,
          includeCancelled: true,
          today,
        }),
      ]);
      // Spec 164 FR 23: the finance pickers never offer trip ideas.
      const currentItems = current.items.filter(
        (trip) => trip.status !== TripStatus.IDEA,
      );
      const pastItems = past.items.filter(
        (trip) => trip.status !== TripStatus.IDEA,
      );
      const ordered = [
        ...currentItems,
        ...pastItems.filter((trip) => trip.status !== TripStatus.CANCELLED),
        ...pastItems.filter((trip) => trip.status === TripStatus.CANCELLED),
      ];

      return ordered.map((trip) => ({ id: trip.id, name: trip.name }));
    },
  });

  return useMemo(
    () => ({
      categories: (categories.data ?? []).map(
        (category): PickerCategory => ({
          archived: category.status === "ARCHIVED",
          id: category.id,
          name: category.name,
          parentId: category.parentId,
          type: category.type,
        }),
      ),
      categoryDtos: categories.data ?? [],
      sources: [
        ...(accounts.data ?? []).map(
          (account): SourceOption => ({
            archived: account.status === "ARCHIVED",
            currency: account.currency,
            id: account.id,
            kind: "ACCOUNT",
            name: account.name,
            ownerId: account.ownerId,
          }),
        ),
        ...(cards.data ?? []).map(
          (card): SourceOption => ({
            archived: card.status === "ARCHIVED",
            closingDay: card.closingDay,
            currency: card.currency,
            id: card.id,
            kind: "CARD",
            name: card.title,
            ownerId: card.ownerId,
          }),
        ),
      ],
      tags: tags.data ?? [],
      trips: trips.data ?? [],
    }),
    [accounts.data, cards.data, categories.data, tags.data, trips.data],
  );
}

export default useFilterOptions;
