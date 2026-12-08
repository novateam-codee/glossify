import type { VehicleCategory } from "@/types";

export type ModGroup =
  | "bodyColor"
  | "wheelModel"
  | "wheelColor"
  | "headlight"
  | "taillight"
  | "frontBumper"
  | "rearBumper"
  | "spoiler"
  | "mirrors"
  | "tint"
  | "bodyKit"
  | "accessories";

export const SINGLE_GROUPS: Exclude<ModGroup, "accessories">[] = [
  "bodyColor",
  "wheelModel",
  "wheelColor",
  "headlight",
  "taillight",
  "frontBumper",
  "rearBumper",
  "spoiler",
  "mirrors",
  "tint",
  "bodyKit",
];

export type Finish = "gloss" | "metallic" | "matte";

export interface ModOption {
  id: string;
  group: ModGroup;
  name: string;
  /** Swatch colour for colour-type options. */
  hex?: string;
  finish?: Finish;
  /** AZN price per vehicle category. DEMO values, editable in the admin panel later. */
  prices: Record<VehicleCategory, number>;
  /** Global switch (admin "enable/disable"). */
  enabled: boolean;
  /** Shown in the tooltip when the option is disabled globally. */
  unavailableReason?: string;
  /** If set, only these body categories can receive the option. */
  appliesTo?: VehicleCategory[];
  /** Model ids for which Glossify cannot install the option, with the reason shown to the customer. */
  restrictedModels?: Record<string, string>;
  /** True for the "no change" default of a group (price 0, never listed in the breakdown). */
  isDefault?: boolean;
}

export type Selection = Record<Exclude<ModGroup, "accessories">, string> & { accessories: string[] };

export interface VehicleRef {
  modelId: string;
  category: VehicleCategory;
}

export const GROUP_LABELS: Record<ModGroup, string> = {
  bodyColor: "Kuzov rəngi",
  wheelModel: "Disk modeli",
  wheelColor: "Disk rəngi",
  headlight: "Fara",
  taillight: "Arxa işıq",
  frontBumper: "Ön bufer",
  rearBumper: "Arxa bufer",
  spoiler: "Spoyler",
  mirrors: "Yan güzgülər",
  tint: "Şüşə tonu",
  bodyKit: "Body kit",
  accessories: "Aksesuarlar",
};

export interface Availability {
  purchasable: boolean;
  reason?: string;
}

/** Whether Glossify can actually supply/install an option for this vehicle. */
export function getAvailability(option: ModOption, vehicle: VehicleRef): Availability {
  if (!option.enabled) {
    return { purchasable: false, reason: option.unavailableReason ?? "Bu seçim hazırda mövcud deyil." };
  }
  if (option.appliesTo && !option.appliesTo.includes(vehicle.category)) {
    return { purchasable: false, reason: "Bu seçim bu kuzov tipi üçün nəzərdə tutulmayıb." };
  }
  const restricted = option.restrictedModels?.[vehicle.modelId];
  if (restricted) return { purchasable: false, reason: restricted };
  return { purchasable: true };
}

export function defaultSelection(catalog: ModOption[]): Selection {
  const sel = { accessories: [] as string[] } as Selection;
  for (const g of SINGLE_GROUPS) {
    const def = catalog.find((o) => o.group === g && o.isDefault);
    if (!def) throw new Error(`No default option for group ${g}`);
    sel[g] = def.id;
  }
  return sel;
}

/**
 * Drops anything that is unknown or not purchasable for the vehicle (e.g. after switching model),
 * resetting single-choice groups to their default. Prices are always computed from the sanitised result.
 */
export function sanitizeSelection(sel: Selection, catalog: ModOption[], vehicle: VehicleRef): Selection {
  const defaults = defaultSelection(catalog);
  const out = { ...defaults } as Selection;
  for (const g of SINGLE_GROUPS) {
    const opt = catalog.find((o) => o.group === g && o.id === sel[g]);
    out[g] = opt && (opt.isDefault || getAvailability(opt, vehicle).purchasable) ? opt.id : defaults[g];
  }
  out.accessories = sel.accessories.filter((id) => {
    const opt = catalog.find((o) => o.group === "accessories" && o.id === id);
    return opt ? getAvailability(opt, vehicle).purchasable : false;
  });
  return out;
}

export interface PriceLine {
  group: ModGroup;
  optionId: string;
  name: string;
  price: number;
}

export function priceSelection(
  sel: Selection,
  catalog: ModOption[],
  vehicle: VehicleRef,
): { lines: PriceLine[]; total: number } {
  const clean = sanitizeSelection(sel, catalog, vehicle);
  const lines: PriceLine[] = [];
  const add = (group: ModGroup, id: string) => {
    const opt = catalog.find((o) => o.group === group && o.id === id);
    if (!opt || opt.isDefault) return;
    lines.push({ group, optionId: opt.id, name: opt.name, price: opt.prices[vehicle.category] });
  };
  for (const g of SINGLE_GROUPS) add(g, clean[g]);
  for (const id of clean.accessories) add("accessories", id);
  const total = Math.round(lines.reduce((s, l) => s + l.price, 0) * 100) / 100;
  return { lines, total };
}

// ---- URL (share link) encoding ----------------------------------------------------------
export function encodeSelection(sel: Selection): string {
  return [...SINGLE_GROUPS.map((g) => sel[g]), sel.accessories.join("+")].join(".");
}

export function decodeSelection(raw: string | null | undefined, catalog: ModOption[]): Selection | null {
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== SINGLE_GROUPS.length + 1) return null;
  const sel = defaultSelection(catalog);
  SINGLE_GROUPS.forEach((g, i) => {
    if (catalog.some((o) => o.group === g && o.id === parts[i])) sel[g] = parts[i];
  });
  sel.accessories = parts[SINGLE_GROUPS.length]
    ? parts[SINGLE_GROUPS.length].split("+").filter((id) => catalog.some((o) => o.group === "accessories" && o.id === id))
    : [];
  return sel;
}
