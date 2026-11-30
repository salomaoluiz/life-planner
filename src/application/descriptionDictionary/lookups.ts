import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import TagDTO from "@application/dto/financial/TagDTO";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";

import { SavedTransactionInput } from "./upsert";

// The entities a saved transaction references, in the shape of the dictionary lookups (spec 129 FR 11).
function buildSavedLookups(params: {
  account?: AccountDTO;
  card?: CreditCardDTO;
  category: CategoryDTO;
  tags: TagDTO[];
}): NonNullable<SavedTransactionInput["lookups"]> {
  const { account, card, category, tags } = params;

  return {
    accounts: account
      ? {
          [account.id]: {
            currency: account.currency ?? DEFAULT_CURRENCY,
            name: account.name,
            ownerId: account.ownerId,
            status: account.status,
          },
        }
      : undefined,
    cards: card
      ? {
          [card.id]: {
            currency: card.currency ?? DEFAULT_CURRENCY,
            name: card.title,
            ownerId: card.ownerId,
            status: card.status,
          },
        }
      : undefined,
    categories: {
      [category.id]: {
        color: category.iconColor,
        icon: category.icon,
        name: category.name,
        scope: category.scopeOwnerIds,
        status: category.status,
        type: category.type as "EXPENSE" | "INCOME",
      },
    },
    tags: Object.fromEntries(tags.map((tag) => [tag.id, { name: tag.name }])),
  };
}

export { buildSavedLookups };
