import { useEffect, useState } from "react";

// Spec 178 FR 2, 7, 17: the screen state that is not server data: the open occurrence (its key survives a refetch), the
// cells opened with "+N" and the routine filter (reset when the screen loses focus).
function useWeekUiState(isFocused: boolean) {
  const [selectedKey, setSelectedKey] = useState<string>();
  const [expanded, setExpanded] = useState<string[]>([]);
  const [routineIds, setRoutineIds] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setRoutineIds([]);
      setFilterOpen(false);
    }
  }, [isFocused]);

  return {
    expanded,
    filterOpen,
    routineIds,
    selectedKey,
    setFilterOpen,
    setRoutineIds,
    setSelectedKey,
    toggleExpanded: (key: string) =>
      setExpanded((current) =>
        current.includes(key)
          ? current.filter((value) => value !== key)
          : [...current, key],
      ),
  };
}

export default useWeekUiState;
