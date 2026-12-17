import OwnerDTO from "@application/dto/user/OwnerDTO";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";

import { countryName } from "./countries";
import {
  formatIdeaWhen,
  ideaDestinationsLine,
  IdeaEstimateDisplay,
  ideaEstimateDisplay,
  IdeaWhenText,
} from "./ideaModel";
import {
  Countdown,
  countdownOf,
  durationDays,
  formatDay,
  formatRange,
} from "./tripDates";

export interface TripUIContext {
  languageTag: string;
  owners: OwnerDTO[];
  today: string;
}

// Pure display model of a trip (spec 143 FR 22-23): returns translation keys, never strings.
class TripUIModel {
  readonly countdown: Countdown | null;
  readonly dateLine: string;
  readonly destinationsLine: string;
  readonly durationDays: number;
  readonly endLabel: string;
  readonly ideaDestinationsLine: string;
  readonly ideaEstimate: IdeaEstimateDisplay | null;
  readonly ideaWhen: IdeaWhenText;
  readonly ownerName: string;
  readonly startLabel: string;
  readonly statusKey: TranslationKeys;
  readonly trip: Trip;

  // FR 20: "Started?" / "Finished?" while the stored status lags behind the dates (never for an archived family).
  get badgeKey(): TranslationKeys | undefined {
    if (!this.trip.suggestedStatus || this.trip.readOnly) {
      return undefined;
    }

    return this.trip.suggestedStatus === TripStatus.IN_PROGRESS
      ? "travel.badge.started"
      : "travel.badge.finished";
  }

  get color(): string {
    return this.trip.color;
  }

  get currency(): string | undefined {
    return this.trip.currency;
  }

  get icon(): string {
    return this.trip.icon;
  }

  get id(): string {
    return this.trip.id;
  }

  get isCancelled(): boolean {
    return this.trip.status === TripStatus.CANCELLED;
  }

  get isFamily(): boolean {
    return this.trip.owner.type === OwnerType.FAMILY;
  }

  get isIdea(): boolean {
    return this.trip.status === TripStatus.IDEA;
  }

  get name(): string {
    return this.trip.name;
  }

  get placeCount(): number {
    return this.trip.idea?.placeCount ?? 0;
  }

  get readOnly(): boolean {
    return this.trip.readOnly;
  }

  get status(): TripStatus {
    return this.trip.status;
  }

  get travelerCount(): number {
    return this.trip.travelers.length;
  }

  constructor(trip: Trip, context: TripUIContext) {
    this.trip = trip;
    this.countdown = countdownOf(trip, context.today);
    this.dateLine = formatRange(trip, context.languageTag, context.today);
    this.durationDays =
      trip.status === TripStatus.IDEA
        ? (trip.idea?.durationDays ?? 0)
        : durationDays(trip);
    this.endLabel = trip.endDate
      ? formatDay(trip.endDate, context.languageTag, context.today)
      : "";
    this.startLabel = trip.startDate
      ? formatDay(trip.startDate, context.languageTag, context.today)
      : "";
    this.ownerName =
      context.owners.find((owner) => owner.id === trip.owner.id)?.name ?? "";
    this.destinationsLine = destinationsLine(trip, context.languageTag);
    this.ideaDestinationsLine = ideaDestinationsLine(trip, context.languageTag);
    this.ideaEstimate = ideaEstimateDisplay(trip.estimate, context.languageTag);
    this.ideaWhen = formatIdeaWhen(
      trip.idea,
      context.languageTag,
      context.today,
    );
    this.statusKey = `travel.status.${trip.status}`;
  }
}

// FR 22: the destination names joined by " · " plus the country of the last destination ("Lisbon · Porto · Portugal").
function destinationsLine(trip: Trip, languageTag: string): string {
  const last = trip.destinations[trip.destinations.length - 1];
  const names = trip.destinations.map((destination) => destination.name);

  return last
    ? [...names, countryName(last.countryCode, languageTag)].join(" · ")
    : names.join(" · ");
}

export default TripUIModel;
