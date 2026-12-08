/**
 * Supported manufacturers and models. NO licensed 3D asset exists for any model yet:
 * `assetUrl: null` means the configurator renders the generic procedural body of the model's
 * category (placeholder). When a licensed GLB is added, set `assetUrl` (see docs/3D-ASSETS.md).
 * `shape` only tweaks the placeholder proportions so models look slightly different.
 */
import type { VehicleCategory } from "@/types";

export interface VehicleBrand {
  id: string;
  name: string;
}

export interface VehicleShape {
  /** Length / width / height multipliers of the placeholder body. */
  length?: number;
  width?: number;
  height?: number;
}

export interface VehicleModel {
  id: string;
  brandId: string;
  name: string;
  category: VehicleCategory;
  yearFrom: number;
  yearTo: number;
  /** Licensed GLB url, or null when the asset is missing. */
  assetUrl: string | null;
  shape?: VehicleShape;
}

export const mockBrands: VehicleBrand[] = [
  { id: "bmw", name: "BMW" },
  { id: "mercedes", name: "Mercedes-Benz" },
  { id: "audi", name: "Audi" },
  { id: "porsche", name: "Porsche" },
  { id: "toyota", name: "Toyota" },
  { id: "lexus", name: "Lexus" },
  { id: "hyundai", name: "Hyundai" },
  { id: "kia", name: "Kia" },
  { id: "volkswagen", name: "Volkswagen" },
  { id: "landrover", name: "Land Rover" },
];

const m = (
  brandId: string,
  id: string,
  name: string,
  category: VehicleCategory,
  yearFrom: number,
  yearTo: number,
  shape?: VehicleShape,
): VehicleModel => ({ id, brandId, name, category, yearFrom, yearTo, assetUrl: null, shape });

export const mockModels: VehicleModel[] = [
  m("bmw", "bmw-3", "3 Series", "sedan", 2015, 2026),
  m("bmw", "bmw-5", "5 Series", "sedan", 2015, 2026, { length: 1.04 }),
  m("bmw", "bmw-x3", "X3", "crossover", 2015, 2026),
  m("bmw", "bmw-x5", "X5", "suv", 2015, 2026),
  m("mercedes", "mercedes-c", "C-Class", "sedan", 2015, 2026),
  m("mercedes", "mercedes-e", "E-Class", "sedan", 2015, 2026, { length: 1.04 }),
  m("mercedes", "mercedes-glc", "GLC", "crossover", 2015, 2026),
  m("mercedes", "mercedes-gle", "GLE", "suv", 2015, 2026),
  m("audi", "audi-a4", "A4", "sedan", 2015, 2026),
  m("audi", "audi-a6", "A6", "sedan", 2015, 2026, { length: 1.04 }),
  m("audi", "audi-q5", "Q5", "crossover", 2015, 2026),
  m("audi", "audi-q7", "Q7", "suv", 2015, 2026),
  m("porsche", "porsche-911", "911", "sedan", 2015, 2026, { length: 0.92, height: 0.84, width: 1.03 }),
  m("porsche", "porsche-macan", "Macan", "crossover", 2015, 2026, { height: 0.96 }),
  m("porsche", "porsche-cayenne", "Cayenne", "suv", 2015, 2026),
  m("toyota", "toyota-camry", "Camry", "sedan", 2015, 2026),
  m("toyota", "toyota-rav4", "RAV4", "crossover", 2015, 2026),
  m("toyota", "toyota-lc", "Land Cruiser", "suv", 2015, 2026, { length: 1.03, height: 1.04 }),
  m("lexus", "lexus-es", "ES", "sedan", 2015, 2026),
  m("lexus", "lexus-rx", "RX", "crossover", 2015, 2026),
  m("lexus", "lexus-lx", "LX", "suv", 2015, 2026, { length: 1.03, height: 1.04 }),
  m("hyundai", "hyundai-elantra", "Elantra", "sedan", 2015, 2026, { length: 0.97 }),
  m("hyundai", "hyundai-tucson", "Tucson", "crossover", 2015, 2026),
  m("hyundai", "hyundai-palisade", "Palisade", "suv", 2019, 2026),
  m("kia", "kia-k5", "K5", "sedan", 2015, 2026),
  m("kia", "kia-sportage", "Sportage", "crossover", 2015, 2026),
  m("kia", "kia-sorento", "Sorento", "suv", 2015, 2026),
  m("volkswagen", "vw-passat", "Passat", "sedan", 2015, 2026),
  m("volkswagen", "vw-tiguan", "Tiguan", "crossover", 2015, 2026),
  m("volkswagen", "vw-touareg", "Touareg", "suv", 2015, 2026),
  m("landrover", "lr-evoque", "Range Rover Evoque", "crossover", 2015, 2026, { height: 0.96 }),
  m("landrover", "lr-defender", "Defender", "suv", 2020, 2026, { length: 0.97, height: 1.04 }),
  m("landrover", "lr-rr", "Range Rover", "suv", 2015, 2026, { length: 1.04 }),
];
