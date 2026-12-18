import { AVAILABLE_CARS } from "../../data/cars.js";

const PRICE_RANGES = [
  ["Under ₹8 Lakh", (n) => n < 8],
  ["₹8 – ₹12 Lakh", (n) => n >= 8 && n <= 12],
  ["₹12 – ₹18 Lakh", (n) => n > 12 && n <= 18],
  ["Above ₹18 Lakh", (n) => n > 18],
];

const YEAR_RANGES = [
  ["2024", (n) => n === 2024],
  ["2023", (n) => n === 2023],
  ["2022", (n) => n === 2022],
  ["2021 & Older", (n) => n <= 2021],
];

const KM_RANGES = [
  ["Under 20,000 km", (n) => n < 20000],
  ["20,000 – 35,000 km", (n) => n >= 20000 && n <= 35000],
  ["Above 35,000 km", (n) => n > 35000],
];

const FUEL_VALUES = ["Petrol", "Diesel", "Hybrid"];
const TRANSMISSION_VALUES = ["Manual", "Automatic"];

function numericOptions(property, ranges, carsList) {
  return ranges
    .map(([label, match]) => ({
      id: label,
      label,
      matches: (car) => match(car[property]),
    }))
    .filter((opt) => carsList.some(opt.matches));
}

function valueOptions(property, values, carsList) {
  return values
    .map((label) => ({
      id: label,
      label,
      matches: (car) => car[property] === label,
    }))
    .filter((opt) => carsList.some(opt.matches));
}

export function modelsFor(selectedBrands = [], carsList = AVAILABLE_CARS) {
  const pool = selectedBrands.length
    ? carsList.filter((car) => selectedBrands.includes(car.brand))
    : carsList;
  return [...new Set(pool.map((car) => car.model))].sort();
}

export function filterGroups(selection = {}, carsList = AVAILABLE_CARS) {
  const brands = [...new Set(carsList.map((car) => car.brand))].sort();

  return [
    {
      key: "brand",
      title: "BRAND",
      options: valueOptions("brand", brands, carsList),
      initiallyOpen: true,
    },
    {
      key: "model",
      title: "MODEL",
      options: valueOptions("model", modelsFor(selection.brand, carsList), carsList),
    },
    {
      key: "price",
      title: "PRICE RANGE",
      options: numericOptions("priceLakhs", PRICE_RANGES, carsList),
      initiallyOpen: true,
    },
    {
      key: "year",
      title: "MANUFACTURING YEAR",
      options: numericOptions("year", YEAR_RANGES, carsList),
    },
    {
      key: "fuel",
      title: "FUEL TYPE",
      options: valueOptions("fuel", FUEL_VALUES, carsList),
      initiallyOpen: true,
    },
    {
      key: "transmission",
      title: "TRANSMISSION",
      options: valueOptions("transmission", TRANSMISSION_VALUES, carsList),
    },
    {
      key: "km",
      title: "KILOMETRES DRIVEN",
      options: numericOptions("km", KM_RANGES, carsList),
    },
  ];
}

export function filterCars(
  search = "",
  selection = {},
  groups = filterGroups(selection),
  sort = "newest",
  carsList = AVAILABLE_CARS
) {
  const query = search.trim().toLowerCase();

  const filtered = carsList.filter((car) => {
    const description = [
      car.year,
      car.brand,
      car.model,
      car.variant,
      car.fuel,
      car.transmission,
      car.bodyType,
    ].join(" ");

    const matchesSearch = !query || description.toLowerCase().includes(query);
    if (!matchesSearch) return false;

    return groups.every(({ key, options }) => {
      const selected = selection[key];
      if (!selected?.length) return true;
      return options.some((option) => selected.includes(option.id) && option.matches(car));
    });
  });

  if (sort === "price-asc") {
    return [...filtered].sort((a, b) => a.priceLakhs - b.priceLakhs);
  }
  if (sort === "price-desc") {
    return [...filtered].sort((a, b) => b.priceLakhs - a.priceLakhs);
  }
  return [...filtered].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

function pruneModels(next, carsList) {
  if (next.model?.length) {
    const available = modelsFor(next.brand ?? [], carsList);
    next.model = next.model.filter((model) => available.includes(model));
    if (!next.model.length) {
      delete next.model;
    }
  }
}

export function setSingleFilter(previous, key, id, carsList = AVAILABLE_CARS) {
  const next = { ...previous };
  if (!id) {
    delete next[key];
  } else {
    next[key] = [id];
  }
  if (key === "brand") {
    pruneModels(next, carsList);
  }
  return next;
}

export function toggleFilter(previous, key, id, carsList = AVAILABLE_CARS) {
  const current = previous[key] ?? [];
  const updated = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];

  const next = { ...previous };
  if (!updated.length) {
    delete next[key];
  } else {
    next[key] = updated;
  }

  if (key === "brand") {
    pruneModels(next, carsList);
  }
  return next;
}

export function removeFilterValue(previous, key, id, carsList = AVAILABLE_CARS) {
  const current = previous[key];
  if (!current?.length) return previous;

  const updated = current.filter((item) => item !== id);
  const next = { ...previous };
  if (!updated.length) {
    delete next[key];
  } else {
    next[key] = updated;
  }

  if (key === "brand") {
    pruneModels(next, carsList);
  }
  return next;
}
