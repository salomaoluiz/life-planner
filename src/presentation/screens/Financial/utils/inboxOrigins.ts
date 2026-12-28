import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import {
  UpcomingInboxOriginEntity,
  UpcomingInboxSource,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";

function originKey(source: UpcomingInboxSource, originId: string): string {
  return `${source}:${originId}`;
}

// Spec 172: an open item of a financing, goal or reinvestment belongs to the origin it was generated from (the
// financing, the goal or the owner of the reinvestment); an automation (API) item belongs to none.
function originOfItem(
  item: InboxItemDTO,
): null | { originId: string; source: UpcomingInboxSource } {
  if (item.source === "FINANCING") {
    return { originId: item.financingId ?? item.id, source: "FINANCING" };
  }
  if (item.source === "GOAL") {
    return { originId: item.goalId ?? item.id, source: "GOAL" };
  }

  return item.source === "REINVESTMENT"
    ? { originId: item.ownerId, source: "REINVESTMENT" }
    : null;
}

// The origins that have upcoming items but no open item right now (the "next without buttons" cards).
function upcomingOnlyOrigins(
  origins: UpcomingInboxOriginEntity[],
  items: InboxItemDTO[],
): UpcomingInboxOriginEntity[] {
  const open = new Set(
    items.flatMap((item) => {
      const origin = originOfItem(item);

      return origin ? [originKey(origin.source, origin.originId)] : [];
    }),
  );

  return origins
    .filter(
      (origin) =>
        origin.count > 0 &&
        origin.next !== null &&
        !open.has(originKey(origin.source, origin.originId)),
    )
    .sort((left, right) =>
      String(left.next?.date).localeCompare(String(right.next?.date)),
    );
}

export { originKey, originOfItem, upcomingOnlyOrigins };
