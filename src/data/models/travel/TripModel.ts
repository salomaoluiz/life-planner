import {
  TravelMode,
  TravelModeTrip,
  Trip,
  TripCounts,
  TripEstimate,
  TripEstimateMode,
  TripIdea,
  TripIdeaBlocker,
  TripIdeaBlockerKind,
  TripPage,
  TripStatus,
  TripTraveler,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import TripWeatherModel from "./TripWeatherModel";

type Json = Record<string, unknown>;

// Spec 143 section 7, spec 164 section 7: the API shape is the model; optional fields are normalized.
class TripModel {
  static toBlockers(data: Json): TripIdeaBlocker[] {
    return ((data.blockers as Json[]) ?? []).map((item) => ({
      count: Number(item.count ?? 0),
      kind: String(item.kind) as TripIdeaBlockerKind,
    }));
  }

  static toCounts(data: Json): TripCounts {
    return {
      cancelled: Number(data.cancelled ?? 0),
      ideas: Number(data.ideas ?? 0),
      inProgress: Number(data.inProgress ?? 0),
      past: Number(data.past ?? 0),
      upcoming: Number(data.upcoming ?? 0),
    };
  }

  static toEstimate(data: unknown): null | TripEstimate {
    if (!data || typeof data !== "object") {
      return null;
    }

    const value = data as Json;
    const perDay =
      typeof value.perDay === "number" ? { perDay: value.perDay } : {};

    return {
      amount: Number(value.amount ?? 0),
      mode: value.mode as TripEstimateMode,
      perPerson: Number(value.perPerson ?? 0),
      total: Number(value.total ?? 0),
      ...perDay,
    };
  }

  static toIdea(data: Json | undefined): TripIdea | undefined {
    if (!data || typeof data !== "object") {
      return undefined;
    }

    return {
      durationDays:
        typeof data.durationDays === "number" ? data.durationDays : null,
      placeCount: Number(data.placeCount ?? 0),
      whenMonth: typeof data.whenMonth === "number" ? data.whenMonth : null,
      whenYear: typeof data.whenYear === "number" ? data.whenYear : null,
    };
  }

  static toPage(data: Json): TripPage {
    return {
      counts: TripModel.toCounts((data.counts as Json) ?? {}),
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripModel.toTrip(item),
      ),
      nextCursor: typeof data.nextCursor === "string" ? data.nextCursor : null,
    };
  }

  static toTraveler(data: Json): TripTraveler {
    return {
      formerMember: data.formerMember === true,
      id: data.id as string,
      kind: data.kind as TripTravelerKind,
      name: data.name as string,
      userId: typeof data.userId === "string" ? data.userId : undefined,
    };
  }

  static toTravelMode(data: Json): TravelMode {
    return {
      defaultTripId:
        typeof data.defaultTripId === "string" ? data.defaultTripId : null,
      trips: ((data.trips as Json[]) ?? []).map(
        (item): TravelModeTrip => ({
          color: item.color as string,
          currency: typeof item.currency === "string" ? item.currency : null,
          endDate: item.endDate as string,
          icon: item.icon as string,
          id: item.id as string,
          name: item.name as string,
          startDate: item.startDate as string,
        }),
      ),
      walletAccountIds: ((data.walletAccountIds as string[]) ?? []).map(String),
    };
  }

  static toTrip(data: Json): Trip {
    const owner = data.owner as { id: string; type: string };
    const ideaData = data.idea as Json | undefined;
    const idea = TripModel.toIdea(ideaData);
    const estimate =
      TripModel.toEstimate(data.estimate) ??
      TripModel.toEstimate(ideaData?.estimate);

    return {
      closedAt: typeof data.closedAt === "string" ? data.closedAt : undefined,
      closingAvailable: data.closingAvailable === true,
      color: data.color as string,
      currency: typeof data.currency === "string" ? data.currency : undefined,
      destinations: ((data.destinations as Json[]) ?? []).map((item) => ({
        countryCode: item.countryCode as string,
        geoLabel: typeof item.geoLabel === "string" ? item.geoLabel : undefined,
        geoStatus: TripWeatherModel.toGeoStatus(item.geoStatus),
        id: typeof item.id === "string" ? item.id : undefined,
        name: item.name as string,
      })),
      endDate: typeof data.endDate === "string" ? data.endDate : undefined,
      estimate,
      icon: data.icon as string,
      ...(idea ? { idea } : {}),
      id: data.id as string,
      linkedCount:
        typeof data.linkedCount === "number" ? data.linkedCount : undefined,
      name: data.name as string,
      notes: typeof data.notes === "string" ? data.notes : null,
      owner: { id: owner.id, type: owner.type as OwnerType },
      readOnly: data.readOnly === true,
      startDate:
        typeof data.startDate === "string" ? data.startDate : undefined,
      status: data.status as TripStatus,
      suggestedStatus:
        typeof data.suggestedStatus === "string"
          ? (data.suggestedStatus as TripStatus)
          : undefined,
      travelers: ((data.travelers as Json[]) ?? []).map((item) =>
        TripModel.toTraveler(item),
      ),
      travelMode: {
        available:
          ((data.travelMode as Json | undefined)?.available as boolean) ===
          true,
        enabled:
          ((data.travelMode as Json | undefined)?.enabled as boolean) === true,
      },
    };
  }
}

export default TripModel;
