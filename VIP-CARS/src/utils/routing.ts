import type { CarListing } from "../data/cars";

export type View =
  | { name: "home" | "all-cars" | "sell-car" }
  | { name: "car-detail"; carId: string; car?: CarListing }
  | { name: "finance"; carId: string | null; car?: CarListing | null };

export function parseHash(): View {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [rawPath, query = ""] = raw.split("?");
  const path = rawPath.replace(/\/+$/, "");
  const params = new URLSearchParams(query);

  if (!path) return { name: "home" };
  if (path === "cars") return { name: "all-cars" };
  if (path.startsWith("cars/")) {
    const carId = decodeURIComponent(path.slice(5));
    return carId ? { name: "car-detail", carId } : { name: "all-cars" };
  }
  if (path === "sell") {
    return { name: "sell-car" };
  }
  if (path === "finance") {
    const carId = params.get("car") ?? null;
    return { name: "finance", carId };
  }
  return { name: "home" };
}

export function toHash(view: View): string {
  switch (view.name) {
    case "home":
      return "#/";
    case "all-cars":
      return "#/cars";
    case "car-detail":
      return `#/cars/${encodeURIComponent(view.car?.id ?? view.carId)}`;
    case "sell-car":
      return "#/sell";
    case "finance": {
      const id = view.car?.id ?? view.carId;
      return id ? `#/finance?car=${encodeURIComponent(id)}` : "#/finance";
    }
  }
}

export function viewTitle(view: View, resolvedCar?: CarListing | null): string {
  switch (view.name) {
    case "home":
      return "VIP CARS — Inspected Used Cars in Coimbatore";
    case "all-cars":
      return "All Available Cars | VIP CARS Coimbatore";
    case "car-detail": {
      const car = resolvedCar ?? view.car;
      return car
        ? `${car.year} ${car.brand} ${car.model} | VIP CARS Coimbatore`
        : "Vehicle Details | VIP CARS Coimbatore";
    }
    case "sell-car":
      return "Sell Your Car | VIP CARS Coimbatore";
    case "finance":
      return "Finance & EMI Assistance | VIP CARS Coimbatore";
  }
}
