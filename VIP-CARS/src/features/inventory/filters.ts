import { type CarListing } from "../../data/cars";
import type { PublicVehicleFilterConfig, PublicVehicleFilterOption } from "../../services/publicVehicleApi";

export type FilterKey = "brand" | "model" | "price" | "year" | "fuel" | "transmission" | "bodyType" | "ownership" | "km";
export type Selection = Partial<Record<FilterKey, string[]>>;
export type SortOption = "newest" | "price-asc" | "price-desc";
type Option = { id: string; label: string; matches: (car: CarListing) => boolean };
type Group = { key: FilterKey; title: string; options: Option[]; initiallyOpen?: boolean };

const DEFAULT_CATEGORY_ORDER: FilterKey[] = ["brand", "model", "price", "year", "fuel", "transmission", "bodyType", "ownership", "km"];

function normalizeText(raw: unknown): string {
  return String(raw ?? "").trim().replace(/\s+/g, " ");
}

function normalizedKey(raw: unknown): string {
  return normalizeText(raw).toLowerCase();
}

function dynamicDiscreteOptions(
  cars: CarListing[],
  getValue: (car: CarListing) => string,
  sortFn: (a: string, b: string) => number = (a, b) => a.localeCompare(b),
): Option[] {
  const unique = new Map<string, string>();
  for (const car of cars) {
    const val = normalizeText(getValue(car));
    const key = val.toLowerCase();
    if (val && !unique.has(key)) unique.set(key, val);
  }
  return [...unique.values()].sort(sortFn).map((label) => {
    const target = label.toLowerCase();
    return { id: label, label, matches: (car: CarListing) => normalizedKey(getValue(car)) === target };
  });
}

function numericOptions(cars: CarListing[], property: "priceLakhs" | "km", ranges: [string, (n: number) => boolean][]): Option[] {
  return ranges
    .map(([label, match]) => ({ id: label, label, matches: (car: CarListing) => match(car[property]) }))
    .filter((opt) => cars.some(opt.matches));
}

function configuredDiscreteOptions(
  cars: CarListing[],
  configured: PublicVehicleFilterOption[],
  getValue: (car: CarListing) => string,
): Option[] {
  const seen = new Set<string>();
  const result: Option[] = [];

  for (const opt of [...configured]
    .filter((item) => item && item.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) {
    const canonical = normalizeText(opt.value ?? opt.label);
    const key = canonical.toLowerCase();
    if (!canonical || seen.has(key)) continue;
    seen.add(key);

    const matches = (car: CarListing) => normalizedKey(getValue(car)) === key;
    if (!cars.some(matches)) continue;

    const enLabel = normalizeText(opt.label || canonical);
    result.push({
      id: canonical,
      label: enLabel,
      matches,
    });
  }

  return result;
}

function configuredRangeOptions(
  cars: CarListing[],
  configured: PublicVehicleFilterOption[],
  getVehicleNumber: (car: CarListing) => number,
): Option[] {
  return [...configured]
    .filter((opt) => opt.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((opt) => {
      const min = opt.min ?? null;
      const max = opt.max ?? null;
      const label = opt.label;
      return {
        id: opt.id || opt.label,
        label,
        matches: (car: CarListing) => {
          const val = getVehicleNumber(car);
          if (!Number.isFinite(val)) return false;
          const lowerOk = min === null || min === undefined ? true : val >= min;
          const upperOk = max === null || max === undefined ? true : val < max;
          return lowerOk && upperOk;
        },
      };
    })
    .filter((opt) => cars.some(opt.matches));
}

export function modelsFor(selectedBrands: string[] = [], cars: CarListing[] = []): string[] {
  const brandKeys = new Set(selectedBrands.map(normalizedKey));
  const pool = brandKeys.size ? cars.filter((car) => brandKeys.has(normalizedKey(car.brand))) : cars;
  const unique = new Map<string, string>();
  for (const car of pool) {
    const val = normalizeText(car.model);
    if (val && !unique.has(val.toLowerCase())) unique.set(val.toLowerCase(), val);
  }
  return [...unique.values()].sort((a, b) => a.localeCompare(b));
}

export function filterGroups(
  selection: Selection,
  cars: CarListing[] = [],
  filterConfig: PublicVehicleFilterConfig | null = null,
): Group[] {
  const hasConfiguredBrand = Array.isArray(filterConfig?.categories?.brand);
  const hasConfiguredPrice = Array.isArray(filterConfig?.categories?.price);
  const hasConfiguredYear = Array.isArray(filterConfig?.categories?.year);
  const hasConfiguredFuel = Array.isArray(filterConfig?.categories?.fuel);
  const hasConfiguredTransmission = Array.isArray(filterConfig?.categories?.transmission);
  const hasConfiguredKm = Array.isArray(filterConfig?.categories?.km);

  const brandOpts = hasConfiguredBrand
    ? configuredDiscreteOptions(cars, filterConfig.categories.brand, (c) => c.brand)
    : dynamicDiscreteOptions(cars, (c) => c.brand);
  const activeBrandIds = selection.brand?.filter((b) => brandOpts.some((o) => normalizedKey(o.id) === normalizedKey(b)));
  const modelOpts = modelsFor(activeBrandIds, cars).map((label) => {
    const target = normalizedKey(label);
    return { id: label, label, matches: (car: CarListing) => normalizedKey(car.model) === target };
  });

  const defaultPriceRanges: [string, (n: number) => boolean][] = [
    ["Under ₹8 Lakh", (n) => n < 8],
    ["₹8 – ₹12 Lakh", (n) => n >= 8 && n < 12],
    ["₹12 – ₹18 Lakh", (n) => n >= 12 && n < 18],
    ["Above ₹18 Lakh", (n) => n >= 18],
  ];
  const defaultKmRanges: [string, (n: number) => boolean][] = [
    ["Under 20,000 km", (n) => n < 20000],
    ["20,000 – 35,000 km", (n) => n >= 20000 && n < 35000],
    ["Above 35,000 km", (n) => n >= 35000],
  ];

  const byKey: Record<FilterKey, Group> = {
    brand: { key: "brand", title: "BRAND", options: brandOpts, initiallyOpen: true },
    model: { key: "model", title: "MODEL", options: modelOpts },
    price: {
      key: "price",
      title: "BUDGET",
      options: hasConfiguredPrice
        ? configuredRangeOptions(cars, filterConfig.categories.price, (c) => c.priceLakhs)
        : numericOptions(cars, "priceLakhs", defaultPriceRanges),
      initiallyOpen: true,
    },
    year: {
      key: "year",
      title: "YEAR",
      options: hasConfiguredYear
        ? configuredDiscreteOptions(cars, filterConfig.categories.year, (c) => String(c.year))
        : dynamicDiscreteOptions(cars, (c) => String(c.year), (a, b) => Number(b) - Number(a)),
    },
    fuel: {
      key: "fuel",
      title: "FUEL TYPE",
      options: hasConfiguredFuel
        ? configuredDiscreteOptions(cars, filterConfig.categories.fuel, (c) => c.fuel)
        : dynamicDiscreteOptions(cars, (c) => c.fuel),
      initiallyOpen: true,
    },
    transmission: {
      key: "transmission",
      title: "TRANSMISSION",
      options: hasConfiguredTransmission
        ? configuredDiscreteOptions(cars, filterConfig.categories.transmission, (c) => c.transmission)
        : dynamicDiscreteOptions(cars, (c) => c.transmission),
    },
    bodyType: { key: "bodyType", title: "BODY TYPE", options: dynamicDiscreteOptions(cars, (c) => c.bodyType) },
    ownership: { key: "ownership", title: "OWNERSHIP", options: dynamicDiscreteOptions(cars, (c) => c.ownership) },
    km: {
      key: "km",
      title: "KM DRIVEN",
      options: hasConfiguredKm
        ? configuredRangeOptions(cars, filterConfig.categories.km, (c) => c.km)
        : numericOptions(cars, "km", defaultKmRanges),
    },
  };

  const orderedKeys = filterConfig?.categorySettings?.length
    ? [...filterConfig.categorySettings]
        .filter((s) => s.enabled !== false && s.key in byKey)
        .sort((a, b) => a.order - b.order)
        .map((s) => s.key as FilterKey)
    : DEFAULT_CATEGORY_ORDER;

  return orderedKeys.map((key) => byKey[key]).filter((g) => g.options.length > 0);
}

export function filterCars(
  search: string,
  selection: Selection,
  groups: Group[],
  sort: SortOption = "newest",
  cars: CarListing[] = [],
) {
  const query = search.trim().toLowerCase();
  const filtered = cars.filter((car) => {
    const description = [car.year, car.brand, car.model, car.variant, car.fuel, car.transmission, car.bodyType, car.ownership].join(" ");
    return (
      description.toLowerCase().includes(query) &&
      groups.every(({ key, options }) => {
        const selected = selection[key];
        return !selected?.length || options.some((option) => selected.includes(option.id) && option.matches(car));
      })
    );
  });

  if (sort === "price-asc") return [...filtered].sort((a, b) => a.priceLakhs - b.priceLakhs);
  if (sort === "price-desc") return [...filtered].sort((a, b) => b.priceLakhs - a.priceLakhs);
  return [...filtered].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export function setSingleFilter(previous: Selection, key: FilterKey, id: string, cars: CarListing[] = []): Selection {
  const next: Selection = { ...previous };
  if (!id) delete next[key];
  else next[key] = [id];

  if (key === "brand" && next.model?.length) {
    const available = modelsFor(next.brand, cars).map(normalizedKey);
    next.model = next.model.filter((m) => available.includes(normalizedKey(m)));
    if (!next.model.length) delete next.model;
  }
  return next;
}

export function toggleFilter(previous: Selection, key: FilterKey, id: string, cars: CarListing[] = []): Selection {
  const current = previous[key] ?? [];
  const next: Selection = {
    ...previous,
    [key]: current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
  };
  if (key === "brand" && next.model?.length) {
    const available = modelsFor(next.brand, cars).map(normalizedKey);
    next.model = next.model.filter((m) => available.includes(normalizedKey(m)));
    if (!next.model.length) delete next.model;
  }
  return next;
}
