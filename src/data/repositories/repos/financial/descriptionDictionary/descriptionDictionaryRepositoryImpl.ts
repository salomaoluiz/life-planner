import { Datasources } from "@data/datasource";
import {
  DESCRIPTION_DICTIONARY_VERSION,
  DescriptionDictionaryEntity,
} from "@domain/entities/financial/DescriptionDictionaryEntity";
import { FinancialDescriptionDictionaryRepository } from "@domain/repositories/financial";

import { StoredDescriptionDictionary } from "./descriptionDictionaryDatasource";

function descriptionDictionaryRepository(
  datasources: Datasources,
): FinancialDescriptionDictionaryRepository {
  const datasource = datasources.financialDescriptionDictionaryDatasource;

  // A stored copy of another format is discarded (FR 9).
  function readCurrent(
    userId: string,
  ): StoredDescriptionDictionary | undefined {
    const stored = datasource.readStored(userId);

    return stored && stored.version === DESCRIPTION_DICTIONARY_VERSION
      ? stored
      : undefined;
  }

  function store(
    userId: string,
    payload: DescriptionDictionaryEntity,
    etag?: string,
  ) {
    datasource.writeStored(userId, {
      etag,
      payload,
      savedAt: new Date().toISOString(),
      version: DESCRIPTION_DICTIONARY_VERSION,
    });
  }

  return {
    clear(userId) {
      datasource.deleteStored(userId);
    },
    load(userId) {
      return readCurrent(userId)?.payload;
    },
    async revalidate(userId) {
      const stored = readCurrent(userId);

      try {
        const result = await datasource.getDescriptionDictionary(stored?.etag);

        if (result.notModified) {
          return stored?.payload;
        }

        // Another payload format: not usable by this app version, keep what is stored.
        if (result.entity.version !== DESCRIPTION_DICTIONARY_VERSION) {
          return stored?.payload;
        }

        store(userId, result.entity, result.etag);

        return result.entity;
      } catch {
        // FR 10: a failed revalidation (offline, 5xx) keeps the stored copy silently.
        return stored?.payload;
      }
    },
    save(userId, dictionary) {
      store(userId, dictionary, readCurrent(userId)?.etag);
    },
  };
}

export default descriptionDictionaryRepository;
