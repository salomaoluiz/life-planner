import { deleteAllCache, deleteCache, deleteItem } from "./delete";
import {
  getIncludeInbox,
  setIncludeInbox,
  subscribeIncludeInbox,
} from "./financePreferences";
import { getAllCacheKeys, getCacheObject, getString } from "./gets";
import { setCacheObject, setString } from "./sets";

const asyncStorage = {
  deleteItem,
  getString,
  setString,
};

const cacheStorage = {
  deleteAllCache,
  deleteCache,
  getAllCacheKeys,
  getCacheObject,
  setCacheObject,
};

const financePreferences = {
  getIncludeInbox,
  setIncludeInbox,
  subscribeIncludeInbox,
};

export { asyncStorage, cacheStorage, financePreferences };

export { default as StorageKeys } from "./types";
