import { NotificationItemEntity } from "@domain/entities/notification/NotificationEntity";
import { TranslationKeys } from "@presentation/i18n/types";

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

const EVENT_BY_KIND: Record<string, { END?: string; START: string }> = {
  CAR_RENTAL: { END: "CAR_RETURN", START: "CAR_PICKUP" },
  FLIGHT: { START: "FLIGHT" },
  LODGING: { END: "CHECK_OUT", START: "CHECK_IN" },
};

// Spec 157 section 8: what a travel line of the center says, from the snapshot (never an amount).
export function travelItemLabel(
  item: Pick<NotificationItemEntity, "snapshot" | "type">,
  t: Translate,
): string {
  const { snapshot } = item;
  const trip = snapshot.tripName ?? snapshot.description;
  const first = snapshot.labels?.[0] ?? snapshot.description;

  if (item.type === "TRAVEL_STATUS") {
    return t(
      snapshot.event === "END"
        ? "notifications.travel.statusEnd"
        : "notifications.travel.statusStart",
      { trip },
    );
  }
  if (item.type === "TRAVEL_CLOSING") {
    const params = {
      card: snapshot.cardName ?? "",
      count: snapshot.count ?? 0,
      day: snapshot.dueDay ?? "",
      trip,
    };

    return t(
      snapshot.offsetKey === "DUE"
        ? "notifications.travel.closingDue"
        : "notifications.travel.closingClosed",
      params,
    );
  }
  if (item.type === "TRAVEL_FX_ALERT") {
    return t("notifications.travel.fxAlert", {
      currency: snapshot.currency ?? "",
      left: snapshot.left ?? "",
      rate: `R$ ${(snapshot.rate ?? "").slice(0, 4)}`,
      trip,
    });
  }
  if (item.type === "TRAVEL_DAY_EXPENSES") {
    return t("notifications.travel.dayExpenses", { trip });
  }
  if (item.type === "TRAVEL_BUDGET") {
    const key = {
      DAY: "budgetDay",
      OVER: "budgetOver",
      WARNING: "budgetWarning",
    }[snapshot.offsetKey ?? "DAY"];

    return t(`notifications.travel.${key ?? "budgetDay"}` as TranslationKeys, {
      trip,
    });
  }
  if (item.type === "TRAVEL_PREPARATION") {
    if (snapshot.offsetKey === "TO_BOOK") {
      return t("notifications.travel.toBook", { booking: first });
    }
    if (snapshot.offsetKey === "LEFT_TO_PAY") {
      return t("notifications.travel.leftToPay", { booking: first });
    }

    const late = t("notifications.travel.late");
    const names = (snapshot.labels ?? []).map((label, index) =>
      snapshot.labelsLate?.includes(index) ? `${label} (${late})` : label,
    );
    const more = snapshot.more ? ` +${snapshot.more}` : "";

    return t("notifications.travel.preparation", {
      items: `${names.join(", ")}${more}`,
    });
  }

  const eventKey =
    EVENT_BY_KIND[snapshot.bookingKind ?? ""]?.[snapshot.event ?? "START"];
  const time = snapshot.eventLocal?.slice(11, 16);

  return t("notifications.travel.bookingLine", {
    event: eventKey
      ? t(`notifications.travel.event.${eventKey}` as TranslationKeys)
      : first,
    time: time ? ` ${time}` : "",
    title: first,
  });
}
