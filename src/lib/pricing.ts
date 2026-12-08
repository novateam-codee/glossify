import { siteConfig } from "@/config/site";
import type { Service, ServicePricing, VehicleCategory } from "@/types";

export function formatPrice(amount: number): string {
  const rounded = Number.isInteger(amount) ? amount.toString() : amount.toFixed(2);
  return `${rounded} ${siteConfig.currencySymbol}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} dəq`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} saat` : `${h} saat ${m} dəq`;
}

export function getPricing(service: Service, vehicle: VehicleCategory): ServicePricing | null {
  if (!service.vehicleCategories.includes(vehicle)) return null;
  return service.pricing[vehicle] ?? null;
}

/** Lowest price across the vehicle categories this service supports. */
export function getMinPrice(service: Service): number | null {
  const prices = service.vehicleCategories
    .map((v) => service.pricing[v]?.price)
    .filter((n): n is number => typeof n === "number");
  return prices.length ? Math.min(...prices) : null;
}

export function getMinDuration(service: Service): number | null {
  const d = service.vehicleCategories
    .map((v) => service.pricing[v]?.durationMin)
    .filter((n): n is number => typeof n === "number");
  return d.length ? Math.min(...d) : null;
}
