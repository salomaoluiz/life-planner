import { NotificationItemEntity } from "@domain/entities/notification/NotificationEntity";
import { TranslationKeys } from "@presentation/i18n/types";

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// Spec 177 section 8: what a routine swap line of the center says, from the snapshot (names and the task, never an e-mail).
export function routineItemLabel(
  item: Pick<NotificationItemEntity, "snapshot">,
  t: Translate,
): string {
  const { snapshot } = item;
  const params = {
    name: snapshot.actorName ?? "",
    owner: snapshot.ownerName ?? "",
    task: snapshot.taskName ?? snapshot.description,
    theirs: snapshot.theirsName ?? "",
    when: snapshot.when ?? "",
    yours: snapshot.yoursName ?? "",
  };

  switch (snapshot.swapEvent) {
    case "ACCEPTED":
    case "TAKEN":
      return t("notifications.routineSwap.accepted", params);
    case "CHANGED":
      return t("notifications.routineSwap.changed", params);
    case "REFUSED":
      return t("notifications.routineSwap.refused", params);
    default:
      return snapshot.swapKind === "SWAP"
        ? t("notifications.routineSwap.newSwap", params)
        : t("notifications.routineSwap.newPass", params);
  }
}
