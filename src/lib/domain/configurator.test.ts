import { describe, expect, it } from "vitest";
import { mockModifications as catalog } from "@/data/mock/modifications";
import { mockModels } from "@/data/mock/vehicles";
import {
  decodeSelection,
  defaultSelection,
  encodeSelection,
  getAvailability,
  priceSelection,
  sanitizeSelection,
  type VehicleRef,
} from "./configurator";

const sedan: VehicleRef = { modelId: "bmw-3", category: "sedan" };
const suv: VehicleRef = { modelId: "bmw-x5", category: "suv" };

describe("configurator pricing", () => {
  it("default selection costs nothing", () => {
    const r = priceSelection(defaultSelection(catalog), catalog, sedan);
    expect(r.total).toBe(0);
    expect(r.lines).toHaveLength(0);
  });

  it("sums selected options and lists them in the breakdown", () => {
    const sel = { ...defaultSelection(catalog), wheelModel: "five-spoke", spoiler: "lip", accessories: ["exhaust-tips"] };
    const r = priceSelection(sel, catalog, sedan);
    expect(r.lines.map((l) => l.optionId).sort()).toEqual(["exhaust-tips", "five-spoke", "lip"]);
    expect(r.total).toBe(1200 + 250 + 220);
  });

  it("uses the price for the vehicle category (sedan vs SUV)", () => {
    const sel = { ...defaultSelection(catalog), wheelModel: "five-spoke" };
    expect(priceSelection(sel, catalog, sedan).total).toBe(1200);
    expect(priceSelection(sel, catalog, suv).total).toBe(1500);
  });

  it("never charges for unavailable options (disabled globally)", () => {
    const sel = { ...defaultSelection(catalog), spoiler: "gt-wing" };
    const r = priceSelection(sel, catalog, sedan);
    expect(r.total).toBe(0);
    expect(sanitizeSelection(sel, catalog, sedan).spoiler).toBe("none");
  });
});

describe("configurator availability", () => {
  const opt = (id: string, group: string) => catalog.find((o) => o.id === id && o.group === group)!;

  it("disabled options explain why", () => {
    const a = getAvailability(opt("gt-wing", "spoiler"), sedan);
    expect(a.purchasable).toBe(false);
    expect(a.reason).toMatch(/GT qanad/);
  });

  it("respects body-category restrictions", () => {
    expect(getAvailability(opt("roof-rack", "accessories"), sedan).purchasable).toBe(false);
    expect(getAvailability(opt("roof-rack", "accessories"), suv).purchasable).toBe(true);
    expect(getAvailability(opt("wide", "bodyKit"), suv).purchasable).toBe(false);
  });

  it("respects per-model restrictions", () => {
    const porsche: VehicleRef = { modelId: "porsche-911", category: "sedan" };
    expect(getAvailability(opt("mesh", "wheelModel"), porsche).purchasable).toBe(false);
    expect(getAvailability(opt("mesh", "wheelModel"), sedan).purchasable).toBe(true);
  });

  it("switching vehicle drops selections that are no longer possible", () => {
    const sel = { ...defaultSelection(catalog), bodyKit: "wide", accessories: ["exhaust-tips"] };
    expect(sanitizeSelection(sel, catalog, sedan).bodyKit).toBe("wide");
    const onSuv = sanitizeSelection(sel, catalog, suv);
    expect(onSuv.bodyKit).toBe("none");
    expect(onSuv.accessories).toEqual(["exhaust-tips"]);
  });
});

describe("share link encoding", () => {
  it("round-trips a selection", () => {
    const sel = { ...defaultSelection(catalog), bodyColor: "racing-red", tint: "35", accessories: ["roof-rack", "side-steps"] };
    expect(decodeSelection(encodeSelection(sel), catalog)).toEqual(sel);
  });
  it("rejects malformed input and ignores unknown ids", () => {
    expect(decodeSelection("garbage", catalog)).toBeNull();
    expect(decodeSelection(null, catalog)).toBeNull();
    const parts = encodeSelection(defaultSelection(catalog)).split(".");
    parts[0] = "does-not-exist";
    expect(decodeSelection(parts.join("."), catalog)!.bodyColor).toBe("original");
  });
});

describe("vehicle catalogue", () => {
  it("covers the ten required manufacturers with at least one model each", () => {
    const brands = new Set(mockModels.map((m) => m.brandId));
    expect([...brands].sort()).toEqual(
      ["audi", "bmw", "hyundai", "kia", "landrover", "lexus", "mercedes", "porsche", "toyota", "volkswagen"].sort(),
    );
  });
  it("every model has a valid year range", () => {
    for (const m of mockModels) expect(m.yearFrom).toBeLessThanOrEqual(m.yearTo);
  });
});
