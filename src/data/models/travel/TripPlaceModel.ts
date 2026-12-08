import {
  PlaceCategoriesResult,
  PlaceCategory,
  PlaceCategoryLookup,
  PlaceEstimate,
  PlacePriority,
  PlaceVisit,
  PlaceWriteResult,
  TripPlace,
  TripPlacesPage,
  VisitedPlace,
  VisitedPlacesPage,
} from "@domain/entities/travel/TripPlaceEntities";

type Json = Record<string, unknown>;

// Spec 149 section 7: absent optional fields are omitted by the API (spec 079 style).
class TripPlaceModel {
  static toCategories(data: Json): PlaceCategoriesResult {
    return {
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripPlaceModel.toCategory(item),
      ),
      readOnly: data.readOnly === true,
      suggestions: ((data.suggestions as Json[]) ?? []).map((item) => ({
        color: item.color as string,
        icon: item.icon as string,
        key: item.key as string,
        name: item.name as string,
      })),
    };
  }

  static toCategory(data: Json): PlaceCategory {
    return {
      archived: data.archived === true,
      color: data.color as string,
      icon: data.icon as string,
      id: data.id as string,
      name: data.name as string,
      placeCount: (data.placeCount as number) ?? 0,
      suggestionKey: text(data.suggestionKey),
    };
  }

  static toLookups(data?: Json): PlaceCategoryLookup[] {
    return (((data?.categories as Json[]) ?? []) as Json[]).map((item) => ({
      archived: item.archived === true,
      color: item.color as string,
      icon: item.icon as string,
      id: item.id as string,
      name: item.name as string,
    }));
  }

  static toPage(data: Json): TripPlacesPage {
    const estimate = data.estimate as Json | undefined;

    return {
      canWrite: data.canWrite !== false,
      categories: TripPlaceModel.toLookups(data.lookups as Json),
      counts: data.counts as TripPlacesPage["counts"],
      estimate: estimate ? TripPlaceModel.toEstimate(estimate) : undefined,
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripPlaceModel.toPlace(item),
      ),
    };
  }

  static toPlace(data: Json): TripPlace {
    const cost = data.cost as Json | undefined;

    return {
      address: text(data.address),
      categoryId: text(data.categoryId),
      cost: cost
        ? { amount: cost.amount as number, currency: cost.currency as string }
        : undefined,
      destinationId: text(data.destinationId),
      id: data.id as string,
      mapsUrl: text(data.mapsUrl),
      name: data.name as string,
      notes: text(data.notes),
      openingHours: text(data.openingHours),
      priority: data.priority as PlacePriority,
      scheduledOn: Array.isArray(data.scheduledOn)
        ? (data.scheduledOn as string[])
        : undefined,
      visit: data.visit
        ? TripPlaceModel.toVisit(data.visit as Json)
        : undefined,
    };
  }

  static toVisit(data: Json): PlaceVisit {
    return {
      rating: typeof data.rating === "number" ? data.rating : undefined,
      recommend:
        typeof data.recommend === "boolean" ? data.recommend : undefined,
      visitedOn: data.visitedOn as string,
    };
  }

  static toVisitedPage(data: Json): VisitedPlacesPage {
    return {
      categories: TripPlaceModel.toLookups(data.lookups as Json),
      items: ((data.items as Json[]) ?? []).map(
        (item): VisitedPlace => ({
          categoryId: text(item.categoryId),
          countryCode: item.countryCode as string,
          destinationName: item.destinationName as string,
          id: item.id as string,
          mapsUrl: text(item.mapsUrl),
          name: item.name as string,
          notes: text(item.notes),
          tripId: item.tripId as string,
          tripName: item.tripName as string,
          visit: TripPlaceModel.toVisit(item.visit as Json),
        }),
      ),
      nextCursor: (data.nextCursor as null | string) ?? null,
    };
  }

  static toWrite(data: Json): PlaceWriteResult {
    return {
      categories: TripPlaceModel.toLookups(data.lookups as Json),
      item: TripPlaceModel.toPlace(data.item as Json),
    };
  }

  private static toEstimate(data: Json): PlaceEstimate {
    return {
      brl: data.brl as number,
      missing: (data.missing as PlaceEstimate["missing"]) ?? [],
      stillToVisit: data.stillToVisit === true,
    };
  }
}

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default TripPlaceModel;
