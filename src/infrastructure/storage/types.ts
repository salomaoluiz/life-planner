enum StorageStringKeys {
  DEVICE_CONFIGS = "@device_configs",
  DEVICE_ID = "@device_id",
  FALLBACK_LANGUAGE = "@fallback_language",
  FINANCE_INCLUDE_INBOX = "@finance_include_inbox",
  LAST_STOCK_OWNER = "@last_stock_owner",
  OFFLINE_QUEUE = "@offline_queue",
  PURCHASE_OFFLINE_QUEUE = "@purchase_offline_queue",
  SESSION_REFRESH_TOKEN = "@session_refresh_token",
  SESSION_TOKEN = "@session_token",
  VERSION_BANNER_DISMISSED = "@version_banner_dismissed",
}

const StorageKeys = {
  string: StorageStringKeys,
};

export type StorageDeleteCache = (key: string) => void;

export type StorageDeleteString = (key: StorageStringKeys | string) => void;

export type StorageGetCacheObject<T> = (key: string) => T | undefined;

export type StorageGetString = (
  key: StorageStringKeys | string,
) => null | string;

export type StorageSetCacheObject<T> = (key: string, value: T) => void;

export type StorageSetString = (
  key: StorageStringKeys | string,
  value: string,
) => void;

export default StorageKeys;
