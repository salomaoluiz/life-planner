import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";

export type FinancialDescriptionDictionaryRepository = {
  // Deletes the stored copy of the user (logout, account deletion).
  clear(userId: string): void;
  // The stored copy, when it exists and has the supported version.
  load(userId: string): DescriptionDictionaryEntity | undefined;
  // Revalidates with the stored ETag: 304 keeps the copy, 200 replaces it, any failure keeps what is stored.
  revalidate(userId: string): Promise<DescriptionDictionaryEntity | undefined>;
  // Stores the dictionary (the local upsert after a save), keeping the ETag it came with.
  save(userId: string, dictionary: DescriptionDictionaryEntity): void;
};
