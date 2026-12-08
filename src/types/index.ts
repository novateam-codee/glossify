/**
 * Domain types. Field names intentionally mirror the future Supabase tables
 * (snake_case columns -> camelCase here) so the data layer can be swapped later.
 */

export type VehicleCategory = "sedan" | "crossover" | "suv";
export const VEHICLE_CATEGORIES: VehicleCategory[] = ["sedan", "crossover", "suv"];

export type ServiceKind = "car_wash" | "detailing";

export interface ServiceSubcategory {
  id: string;
  categoryId: string;
  name: string;
  sortOrder: number;
}

export interface ServiceCategory {
  id: string;
  kind: ServiceKind;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  subcategories: ServiceSubcategory[];
}

export interface ServicePricing {
  /** AZN. Demo value, configurable from the admin panel later. */
  price: number;
  /** Estimated duration in minutes. Demo value. */
  durationMin: number;
}

export interface Service {
  id: string;
  slug: string;
  kind: ServiceKind;
  categoryId: string;
  subcategoryId: string;
  name: string;
  description: string;
  features: string[];
  /** null -> a placeholder visual is rendered until real photography is uploaded. */
  imageUrl: string | null;
  isActive: boolean;
  isPopular: boolean;
  vehicleCategories: VehicleCategory[];
  pricing: Partial<Record<VehicleCategory, ServicePricing>>;
}

export interface Branch {
  id: string;
  slug: string;
  name: string;
  /** Placeholder until the real address is finalised. */
  address: string;
  lat: number;
  lng: number;
  phone: string;
  carWashBays: number;
  detailingBays: number;
  open24h: boolean;
  isPlaceholder: boolean;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  serviceName: string;
  branchName: string;
  createdAt: string;
  isDemo: boolean;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  /** null -> placeholder before/after rendering. */
  beforeUrl: string | null;
  afterUrl: string | null;
  isDemo: boolean;
}

export interface GalleryCategory {
  id: string;
  name: string;
}
