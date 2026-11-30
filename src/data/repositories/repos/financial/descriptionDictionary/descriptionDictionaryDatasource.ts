import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";

export interface DescriptionDictionaryDatasource {
  deleteStored(userId: string): void;
  getDescriptionDictionary(etag?: string): Promise<DescriptionDictionaryFetch>;
  readStored(userId: string): StoredDescriptionDictionary | undefined;
  writeStored(userId: string, stored: StoredDescriptionDictionary): void;
}

export type DescriptionDictionaryFetch =
  | { entity: DescriptionDictionaryEntity; etag?: string; notModified: false }
  | { notModified: true };

// What is kept on the device, per user (spec 129 FR 9).
export interface StoredDescriptionDictionary {
  etag?: string;
  payload: DescriptionDictionaryEntity;
  savedAt: string;
  version: number;
}
