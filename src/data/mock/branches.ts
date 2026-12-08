/**
 * PLACEHOLDER BRANCHES — the real addresses are not finalised. Coordinates are generic points
 * around central Sumqayıt, NOT business locations. Editable from the admin panel later.
 */
import type { Branch } from "@/types";

export const mockBranches: Branch[] = [
  {
    id: "br-1",
    slug: "filial-1",
    name: "Glossify Filial 1",
    address: "Sumqayıt — ünvan təyin olunacaq (placeholder)",
    lat: 40.5897,
    lng: 49.6686,
    phone: "+994 00 000 00 01",
    carWashBays: 3,
    detailingBays: 1,
    open24h: true,
    isPlaceholder: true,
  },
  {
    id: "br-2",
    slug: "filial-2",
    name: "Glossify Filial 2",
    address: "Sumqayıt — ünvan təyin olunacaq (placeholder)",
    lat: 40.6012,
    lng: 49.6405,
    phone: "+994 00 000 00 02",
    carWashBays: 3,
    detailingBays: 1,
    open24h: true,
    isPlaceholder: true,
  },
  {
    id: "br-3",
    slug: "filial-3",
    name: "Glossify Filial 3",
    address: "Sumqayıt — ünvan təyin olunacaq (placeholder)",
    lat: 40.5765,
    lng: 49.7012,
    phone: "+994 00 000 00 03",
    carWashBays: 3,
    detailingBays: 1,
    open24h: true,
    isPlaceholder: true,
  },
];
