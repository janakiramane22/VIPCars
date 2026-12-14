import { useMemo, useState } from "react";
import {
  filterCars,
  filterGroups,
  removeFilterValue,
  setSingleFilter,
  toggleFilter,
} from "./filters";

function selectionsEqual(a, b) {
  const keysA = Object.keys(a).filter((k) => a[k]?.length);
  const keysB = Object.keys(b).filter((k) => b[k]?.length);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => {
    const valsA = a[key] ?? [];
    const valsB = b[key] ?? [];
    return valsA.length === valsB.length && valsA.every((val, i) => val === valsB[i]);
  });
}

export function useInventoryFilters(initialSelection = {}) {
  const [draftSearch, setDraftSearch] = useState("");
  const [draftSelection, setDraftSelection] = useState(initialSelection);
  const [draftSort, setDraftSort] = useState("newest");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedSelection, setAppliedSelection] = useState(initialSelection);
  const [appliedSort, setAppliedSort] = useState("newest");

  const draftGroups = useMemo(() => filterGroups(draftSelection), [draftSelection]);
  const appliedGroups = useMemo(() => filterGroups(appliedSelection), [appliedSelection]);

  const filteredCars = useMemo(
    () => filterCars(appliedSearch, appliedSelection, appliedGroups, appliedSort),
    [appliedSearch, appliedSelection, appliedGroups, appliedSort]
  );

  const activeChips = useMemo(
    () =>
      Object.entries(appliedSelection).flatMap(([key, vals]) =>
        (vals ?? []).map((val) => ({ key, val }))
      ),
    [appliedSelection]
  );

  const appliedCount = activeChips.length + (appliedSearch.trim() ? 1 : 0);
  const draftCount =
    Object.values(draftSelection).reduce((sum, vals) => sum + (vals?.length ?? 0), 0) +
    (draftSearch.trim() ? 1 : 0);

  const hasPendingChanges =
    draftSearch !== appliedSearch ||
    draftSort !== appliedSort ||
    !selectionsEqual(draftSelection, appliedSelection);

  function applyFilters() {
    setAppliedSearch(draftSearch);
    setAppliedSelection(draftSelection);
    setAppliedSort(draftSort);
  }

  function clearAll() {
    setDraftSearch("");
    setDraftSelection({});
    setDraftSort("newest");
    setAppliedSearch("");
    setAppliedSelection({});
    setAppliedSort("newest");
  }

  function selectSingleDraft(key, id) {
    setDraftSelection((prev) => setSingleFilter(prev, key, id));
  }

  function toggleDraft(key, id) {
    setDraftSelection((prev) => toggleFilter(prev, key, id));
  }

  function removeAppliedSearch() {
    setDraftSearch("");
    setAppliedSearch("");
  }

  function removeAppliedFilter(key, val) {
    setDraftSelection((prev) => removeFilterValue(prev, key, val));
    setAppliedSelection((prev) => removeFilterValue(prev, key, val));
  }

  return {
    draftSearch,
    setDraftSearch,
    draftSelection,
    draftSort,
    setDraftSort,
    appliedSearch,
    appliedSort,
    draftGroups,
    filteredCars,
    activeChips,
    appliedCount,
    draftCount,
    hasPendingChanges,
    applyFilters,
    clearAll,
    selectSingleDraft,
    toggleDraft,
    removeAppliedSearch,
    removeAppliedFilter,
  };
}
