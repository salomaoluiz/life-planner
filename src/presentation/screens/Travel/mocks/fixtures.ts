import OwnerDTO from "@application/dto/user/OwnerDTO";
import {
  Trip,
  TripStatus,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { DEFAULT_TRIP_COLOR } from "@presentation/constants/tripCover";

import TripUIModel from "../models/TripUIModel";

export const owners = [
  new OwnerDTO({ id: "u-1", name: "Ana", type: OwnerType.USER }),
  new OwnerDTO({ id: "f-1", name: "Family Neto", type: OwnerType.FAMILY }),
];

export function modelFixture(
  overrides: Partial<Trip> = {},
  today = "2026-12-04",
): TripUIModel {
  return new TripUIModel(tripFixture(overrides), {
    languageTag: "en-US",
    owners,
    today,
  });
}

export function tripFixture(overrides: Partial<Trip> = {}): Trip {
  return {
    color: DEFAULT_TRIP_COLOR,
    currency: "EUR",
    destinations: [
      { countryCode: "PT", name: "Lisbon" },
      { countryCode: "PT", name: "Porto" },
    ],
    endDate: "2027-04-26",
    icon: "airplane",
    id: "trip-1",
    name: "Portugal trip",
    owner: { id: "f-1", type: OwnerType.FAMILY },
    readOnly: false,
    startDate: "2027-04-12",
    status: TripStatus.PLANNING,
    travelers: [
      {
        formerMember: false,
        id: "tr-1",
        kind: TripTravelerKind.MEMBER,
        name: "Ana",
        userId: "u-1",
      },
      {
        formerMember: false,
        id: "tr-2",
        kind: TripTravelerKind.GUEST,
        name: "João",
      },
    ],
    ...overrides,
  };
}
