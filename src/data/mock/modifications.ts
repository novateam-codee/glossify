/**
 * DEMO modification catalogue. Prices (AZN) and availability are illustrative samples, NOT business
 * decisions. In the backend phase these live in `vehicle_modifications` / `modification_prices` and are
 * managed (enabled/disabled, priced) from the admin panel.
 */
import type { ModOption, ModGroup } from "@/lib/domain/configurator";

type P = [number, number, number];
const o = (
  group: ModGroup,
  id: string,
  name: string,
  p: P,
  extra: Partial<ModOption> = {},
): ModOption => ({
  id,
  group,
  name,
  prices: { sedan: p[0], crossover: p[1], suv: p[2] },
  enabled: true,
  ...extra,
});
const def = (group: ModGroup, id: string, name: string, extra: Partial<ModOption> = {}) =>
  o(group, id, name, [0, 0, 0], { isDefault: true, ...extra });

export const mockModifications: ModOption[] = [
  // Body colour
  def("bodyColor", "original", "Orijinal (qara)", { hex: "#16171a", finish: "gloss" }),
  o("bodyColor", "pearl-white", "Mirvari ağ", [900, 1050, 1200], { hex: "#ecebe6", finish: "metallic" }),
  o("bodyColor", "graphite", "Qrafit metallik", [850, 1000, 1150], { hex: "#4a4d54", finish: "metallic" }),
  o("bodyColor", "racing-red", "Yarış qırmızısı", [800, 950, 1100], { hex: "#b3141c", finish: "gloss" }),
  o("bodyColor", "deep-blue", "Dərin mavi", [850, 1000, 1150], { hex: "#14346b", finish: "metallic" }),
  o("bodyColor", "british-green", "Zümrüd yaşıl", [850, 1000, 1150], { hex: "#1b4a36", finish: "metallic" }),
  o("bodyColor", "matte-grey", "Mat boz (wrap)", [1300, 1500, 1750], { hex: "#6b6e72", finish: "matte" }),
  o("bodyColor", "satin-gold", "Saten qızılı (wrap)", [1500, 1750, 2000], {
    hex: "#b08d3c",
    finish: "metallic",
    enabled: false,
    unavailableReason: "Bu rəng üçün film tədarükçüsü hələ təsdiqlənməyib. Tezliklə əlavə oluna bilər.",
  }),

  // Wheel model
  def("wheelModel", "stock", "Orijinal disk"),
  o("wheelModel", "five-spoke", "5 qollu sport", [1200, 1350, 1500]),
  o("wheelModel", "multi-spoke", "Çoxqollu", [1400, 1550, 1700]),
  o("wheelModel", "turbine", "Turbin", [1600, 1750, 1900]),
  o("wheelModel", "mesh", "Mesh (tor)", [1800, 1950, 2100], {
    restrictedModels: { "porsche-911": "Bu model üçün mesh disklərin ölçüsü hazırda tədarük olunmur." },
  }),

  // Wheel colour
  def("wheelColor", "silver", "Gümüşü", { hex: "#c3c6cc" }),
  o("wheelColor", "gloss-black", "Parlaq qara", [120, 120, 150], { hex: "#0c0c0d" }),
  o("wheelColor", "gunmetal", "Gunmetal", [120, 120, 150], { hex: "#4a4c52" }),
  o("wheelColor", "bronze", "Bürünc", [150, 150, 180], { hex: "#8a6234" }),
  o("wheelColor", "gold", "Qızılı", [150, 150, 180], { hex: "#c8a951" }),
  o("wheelColor", "white", "Ağ", [150, 150, 180], { hex: "#efefef" }),

  // Headlights
  def("headlight", "stock", "Orijinal"),
  o("headlight", "led-strip", "LED zolaq", [450, 500, 550]),
  o("headlight", "angel-ring", "Angel ring", [550, 600, 650]),
  o("headlight", "smoked", "Tündləşdirilmiş", [300, 330, 360]),

  // Tail lights
  def("taillight", "stock", "Orijinal"),
  o("taillight", "smoked", "Tündləşdirilmiş", [300, 330, 360]),
  o("taillight", "led-bar", "LED zolaq", [650, 700, 750], {
    restrictedModels: { "mercedes-gle": "Bu model üçün birləşik LED zolaq quraşdırma mümkün deyil." },
  }),

  // Front bumper
  def("frontBumper", "stock", "Orijinal"),
  o("frontBumper", "sport", "Sport (splitter)", [900, 1000, 1100]),
  o("frontBumper", "aggressive", "Aqressiv", [1300, 1450, 1600], { appliesTo: ["sedan", "crossover"] }),

  // Rear bumper
  def("rearBumper", "stock", "Orijinal"),
  o("rearBumper", "sport-diffuser", "Sport diffuzor", [850, 950, 1050]),

  // Spoiler
  def("spoiler", "none", "Yoxdur"),
  o("spoiler", "lip", "Lip spoyler", [250, 280, 300]),
  o("spoiler", "ducktail", "Ducktail", [450, 500, 550]),
  o("spoiler", "gt-wing", "GT qanad", [1100, 1200, 1300], {
    enabled: false,
    unavailableReason: "GT qanad üçün sertifikatlı quraşdırma hələ təmin olunmayıb.",
  }),

  // Mirrors
  def("mirrors", "stock", "Orijinal"),
  o("mirrors", "carbon", "Karbon örtük", [500, 500, 550]),
  o("mirrors", "chrome", "Xrom", [250, 250, 280]),
  o("mirrors", "black", "Parlaq qara", [200, 200, 220]),

  // Window tint
  def("tint", "none", "Orijinal"),
  o("tint", "35", "35% ton", [120, 140, 160]),
  o("tint", "20", "20% ton", [140, 160, 180]),
  o("tint", "5", "5% ton (limousine)", [160, 180, 200], {
    enabled: false,
    unavailableReason: "5% ton ön şüşələrdə qanunvericiliklə məhdudlaşdırıla bilər; yalnız hüquqi yoxlamadan sonra təklif olunacaq.",
  }),

  // Body kit
  def("bodyKit", "none", "Yoxdur"),
  o("bodyKit", "sport", "Sport kit (astana + arxa lip)", [1500, 1700, 1900]),
  o("bodyKit", "wide", "Geniş kit (qanad uzantıları)", [3200, 3500, 3900], { appliesTo: ["sedan"] }),

  // Accessories (multi-select)
  o("accessories", "roof-rack", "Dam relsləri", [350, 400, 450], { appliesTo: ["crossover", "suv"] }),
  o("accessories", "side-steps", "Yan pilləkən", [600, 650, 700], { appliesTo: ["crossover", "suv"] }),
  o("accessories", "exhaust-tips", "Xrom egzoz ucluqları", [220, 240, 260]),
];
