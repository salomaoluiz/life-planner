import { TripIdeaBlocker } from "@domain/entities/travel/TripEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

// Spec 164 FR 18: one localized label per blocker kind, with its count ("3 linked expenses", "1 booking").
function ideaBlockerLabelKey(blocker: TripIdeaBlocker): TranslationKeys {
  const base = `travel.idea.blockers.${blocker.kind}` as const;

  return pluralKey(base, blocker.count) as TranslationKeys;
}

export { ideaBlockerLabelKey };
