const MODEL_CODES: Record<string, string> = {
  nexon: "NEX",
  creta: "CRE",
  thar: "THA",
  "innova crysta": "INN",
  swift: "SWF",
  city: "CTY",
  "grand vitara": "GVT",
  seltos: "SLT",
  x1: "X1",
};

const COLOUR_CODES: Record<string, string> = {
  white: "WHT",
  black: "BLK",
  grey: "GRY",
  gray: "GRY",
  silver: "SLV",
  red: "RED",
  blue: "BLU",
  green: "GRN",
  forest: "GRN",
  olive: "OLV",
};

function resolveModelCode(model: string): string {
  const key = model.trim().toLowerCase();
  if (MODEL_CODES[key]) return MODEL_CODES[key];
  return key.replace(/[^a-z0-9]/g, "").slice(0, 3).toUpperCase() || "CAR";
}

function resolveColourCode(color: string): string {
  const lower = color.trim().toLowerCase();
  for (const [token, code] of Object.entries(COLOUR_CODES)) {
    if (lower.includes(token)) return code;
  }
  return lower.replace(/[^a-z0-9]/g, "").slice(0, 3).toUpperCase() || "CLR";
}

/**
 * Generates a permanent VIP CARS vehicle ID in the format:
 * VIP-[MODEL]-[COLOUR]-[NUMBER] (e.g. VIP-NEX-WHT-01).
 * Sequence starts at 01 per model-and-colour combination.
 */
export function generateVehicleId(model: string, color: string, sequence: number): string {
  const num = String(Math.max(1, Math.floor(sequence))).padStart(2, "0");
  return `VIP-${resolveModelCode(model)}-${resolveColourCode(color)}-${num}`;
}
