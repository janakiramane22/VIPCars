import { useState } from "react";
import { usePublicInventory } from "../../context/PublicInventoryContext";
import {
  filterCars,
  filterGroups,
  setSingleFilter,
  toggleFilter,
  type FilterKey,
  type Selection,
  type SortOption,
} from "./filters";
import { CARS_PER_PAGE, paginateItems } from "./pagination";

export function useInventoryFilters(initialSelection: Selection | undefined) {
  const { availableCars, filterConfig } = usePublicInventory();
  const [draftSearch, setDraftSearch] = useState("");
  const [draftSelection, setDraftSelection] = useState<Selection>(initialSelection ?? {});
  const [draftSort, setDraftSort] = useState<SortOption>("newest");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedSelection, setAppliedSelection] = useState<Selection>(initialSelection ?? {});
  const [appliedSort, setAppliedSort] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const draftGroups = filterGroups(draftSelection, availableCars, filterConfig);
  const appliedGroups = filterGroups(appliedSelection, availableCars, filterConfig);
  const filteredCars = filterCars(appliedSearch, appliedSelection, appliedGroups, appliedSort, availableCars);
  const pagination = paginateItems(filteredCars, currentPage, CARS_PER_PAGE);

  const activeChips = (Object.entries(appliedSelection) as [FilterKey, string[] | undefined][]).flatMap(([key, vals]) => {
    const groupOptions = appliedGroups.find((g) => g.key === key)?.options ?? [];
    return (vals ?? []).map((val) => ({
      key,
      val,
      label: groupOptions.find((o) => o.id === val)?.label ?? val,
    }));
  });
  const appliedCount = activeChips.length + (appliedSearch ? 1 : 0);
  const draftCount =
    Object.values(draftSelection).reduce((sum, vals) => sum + (vals?.length ?? 0), 0) + (draftSearch.trim() ? 1 : 0);
  const hasPendingChanges =
    draftSearch !== appliedSearch ||
    draftSort !== appliedSort ||
    JSON.stringify(draftSelection) !== JSON.stringify(appliedSelection);

  const applyFilters = () => {
    setAppliedSearch(draftSearch);
    setAppliedSelection(draftSelection);
    setAppliedSort(draftSort);
    setCurrentPage(1);
  };

  const clearAll = () => {
    setDraftSearch("");
    setDraftSelection({});
    setDraftSort("newest");
    setAppliedSearch("");
    setAppliedSelection({});
    setAppliedSort("newest");
    setCurrentPage(1);
  };

  const selectSingleDraft = (key: FilterKey, id: string) =>
    setDraftSelection((prev) => setSingleFilter(prev, key, id, availableCars));

  const toggleDraft = (key: FilterKey, id: string) =>
    setDraftSelection((prev) => toggleFilter(prev, key, id, availableCars));

  const removeAppliedSearch = () => {
    setDraftSearch("");
    setAppliedSearch("");
    setCurrentPage(1);
  };

  const removeAppliedFilter = (key: FilterKey, val: string) => {
    setDraftSelection((prev) => toggleFilter(prev, key, val, availableCars));
    setAppliedSelection((prev) => toggleFilter(prev, key, val, availableCars));
    setCurrentPage(1);
  };

  return {
    draftSearch,
    setDraftSearch,
    draftSelection,
    draftSort,
    setDraftSort,
    appliedSearch,
    draftGroups,
    filteredCars,
    paginatedCars: pagination.pageItems,
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    setCurrentPage,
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
