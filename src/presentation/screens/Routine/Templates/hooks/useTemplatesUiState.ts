import { useState } from "react";

import { asyncStorage } from "@infrastructure/storage";

import {
  parseTemplatesFilter,
  TEMPLATES_ALL,
  TemplatesFilter,
} from "../models/TemplatesUIModel";

// Spec 184 decision 15: the chosen filter chip is remembered per user on the device; a corrupt value shows "All".
export function readTemplatesFilter(userId: string): TemplatesFilter {
  try {
    return parseTemplatesFilter(
      asyncStorage.getString(templatesUiStorageKey(userId)),
    );
  } catch {
    return TEMPLATES_ALL;
  }
}

export function templatesUiStorageKey(userId: string): string {
  return `routines.templates.filter.${userId}`;
}

function useTemplatesUiState(userId: string) {
  const [filter, setFilterState] = useState<TemplatesFilter>(() =>
    userId ? readTemplatesFilter(userId) : TEMPLATES_ALL,
  );

  function setFilter(next: TemplatesFilter) {
    setFilterState(next);

    if (userId) {
      asyncStorage.setString(templatesUiStorageKey(userId), next);
    }
  }

  return { filter, setFilter };
}

export default useTemplatesUiState;
