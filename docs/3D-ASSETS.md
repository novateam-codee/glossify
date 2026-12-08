# 3D vehicle assets — integration guide

## Current status (honest)

- **No licensed vehicle model exists in the project.** Every model in `src/data/mock/vehicles.ts` has
  `assetUrl: null`, so the configurator renders a **procedural placeholder** body for the model's category
  (sedan / crossover / SUV), scaled slightly per model. It is NOT a replica of any brand's car.
- All configurator options (colour, rims, lights, bumpers, spoiler, mirrors, tint, body kit, accessories)
  change real geometry/materials on the placeholder. The same option data drives real assets once added.
- The GLB loader (`src/components/configurator/GltfVehicle.tsx`) is written but **has not been tested with a
  real file** because none exists yet. Treat it as unverified until the first licensed asset is integrated.

## Missing assets (all 10 brands, 32 models)

BMW: 3 Series, 5 Series, X3, X5 · Mercedes-Benz: C-Class, E-Class, GLC, GLE · Audi: A4, A6, Q5, Q7 ·
Porsche: 911, Macan, Cayenne · Toyota: Camry, RAV4, Land Cruiser · Lexus: ES, RX, LX ·
Hyundai: Elantra, Tucson, Palisade · Kia: K5, Sportage, Sorento · Volkswagen: Passat, Tiguan, Touareg ·
Land Rover: Range Rover Evoque, Defender, Range Rover.

(Model years 2015-2026 share the model asset until generation-specific assets are provided.)

## Licensing rules

- Use only assets you own, commissioned, or that carry a licence allowing commercial use in a web product.
- Brand logos/trademarks on car models may need the manufacturer's permission; ask the seller/licensor.
- Keep a record (source URL, licence, author, attribution text) per asset in the admin "3D assets" module.
- Do not use rips from games or unlicensed marketplace downloads.

## File requirements

- Format: **GLB** (glTF 2.0 binary), Y-up, metres, car facing **+X**, centred on origin, wheels on y = 0.
- Target: < 3 MB per vehicle, < 150k triangles, textures <= 2048 px (KTX2/WebP where possible).
  Optimise with `gltf-transform optimize` (Draco/Meshopt + texture compression).
- Store in Supabase Storage (`vehicle-assets` bucket) and put the public URL in `vehicle_assets` /
  `vehicle_models.asset_url`.

## Naming conventions the loader expects

| What | Convention |
|---|---|
| Body paint | material name starts with `Paint` (colour is overridden) |
| Rims | material name starts with `Rim` |
| Glass | material name starts with `Glass` (opacity set from tint) |
| Optional parts | node named `Mod_<group>_<optionId>`, visible only when selected |

Groups: `wheelModel, headlight, taillight, frontBumper, rearBumper, spoiler, mirrors, bodyKit, accessories`.
Option ids come from `src/data/mock/modifications.ts` (e.g. `Mod_spoiler_ducktail`, `Mod_accessories_roof-rack`).
Parts of an option a given model cannot receive should simply be omitted from the GLB and the option marked
unavailable for that model (`restrictedModels`).

## How to add a model

1. Add/verify the row in `vehicles.ts` (later: admin panel -> Vehicles).
2. Upload the optimised GLB, set `assetUrl`.
3. Open `/configurator?m=<modelId>`, check every option group, and fix node/material names.
4. Mark in the admin panel which options are installable for that model.
