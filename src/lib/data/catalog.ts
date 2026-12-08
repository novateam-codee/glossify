/**
 * Data access layer. Pages call ONLY these functions. Reads come from Supabase through the public
 * (cookie-less) client; RLS lets anonymous visitors read only published catalog/content rows.
 * Results are cached and tagged "catalog"; admin actions call updateTag("catalog") after a change.
 */
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import serviceImages from "@/config/service-images.json";
import type { ModGroup, ModOption } from "@/lib/domain/configurator";
import type { VehicleBrand, VehicleModel } from "@/data/mock/vehicles";
import type {
  Branch,
  Faq,
  GalleryCategory,
  GalleryItem,
  Review,
  Service,
  ServiceCategory,
  ServiceKind,
  VehicleCategory,
} from "@/types";

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error || !res.data) throw new Error(`Supabase ${what}: ${res.error?.message ?? "no data"}`);
  return res.data;
}

export async function getCategories(kind?: ServiceKind): Promise<ServiceCategory[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const s = db();
  const [cats, subs] = await Promise.all([
    s.from("service_categories").select("*").order("sort_order"),
    s.from("service_subcategories").select("*").order("sort_order"),
  ]);
  const subRows = must(subs, "subcategories");
  return must(cats, "categories")
    .filter((c) => !kind || c.kind === kind)
    .map((c) => ({
      id: c.id,
      kind: c.kind,
      slug: c.slug,
      name: c.name,
      description: c.description,
      sortOrder: c.sort_order,
      subcategories: subRows
        .filter((x) => x.category_id === c.id)
        .map((x) => ({ id: x.id, categoryId: x.category_id, name: x.name, sortOrder: x.sort_order })),
    }));
}

async function loadServices(): Promise<Service[]> {
  const s = db();
  const [svc, pr] = await Promise.all([
    s.from("services").select("*").eq("is_active", true).order("sort_order"),
    s.from("service_pricing").select("*"),
  ]);
  const prices = must(pr, "pricing");
  return must(svc, "services").map((x) => {
    const mine = prices.filter((p) => p.service_id === x.id);
    const pricing: Service["pricing"] = {};
    for (const p of mine) pricing[p.vehicle_category as VehicleCategory] = { price: Number(p.price), durationMin: p.duration_min };
    return {
      id: x.id,
      slug: x.slug,
      kind: x.kind,
      categoryId: x.category_id,
      subcategoryId: x.subcategory_id,
      name: x.name,
      description: x.description,
      features: x.features ?? [],
      // Uploaded (admin panel) image wins; otherwise a file from public/services (see scripts/sync-service-images.mjs).
      imageUrl: x.image_url ?? (serviceImages as Record<string, string>)[x.slug] ?? null,
      isActive: x.is_active,
      isPopular: x.is_popular,
      vehicleCategories: mine.map((p) => p.vehicle_category as VehicleCategory),
      pricing,
    };
  });
}

export async function getServices(opts: { kind?: ServiceKind; popularOnly?: boolean } = {}): Promise<Service[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  return (await loadServices()).filter((s) => (!opts.kind || s.kind === opts.kind) && (!opts.popularOnly || s.isPopular));
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  return (await loadServices()).find((s) => s.slug === slug) ?? null;
}

export async function getBranches(): Promise<Branch[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const rows = must(await db().from("branches").select("*").eq("is_active", true).order("sort_order"), "branches");
  return rows.map((b) => ({
    id: b.id,
    slug: b.slug,
    name: b.name,
    address: b.address,
    lat: b.lat,
    lng: b.lng,
    phone: b.phone,
    carWashBays: b.car_wash_bays,
    detailingBays: b.detailing_bays,
    open24h: b.open_24h,
    isPlaceholder: b.is_placeholder,
  }));
}

export async function getReviews(limit?: number): Promise<Review[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const rows = must(
    await db().from("reviews").select("*").eq("is_published", true).order("created_at", { ascending: false }),
    "reviews",
  );
  const list = rows.map((r) => ({
    id: r.id,
    authorName: r.author_name,
    rating: r.rating,
    text: r.text,
    serviceName: r.service_name,
    branchName: r.branch_name,
    createdAt: r.created_at,
    isDemo: r.is_demo,
  }));
  return limit ? list.slice(0, limit) : list;
}

export async function getVehicleBrands(): Promise<VehicleBrand[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  return must(await db().from("vehicle_brands").select("id, name").order("name"), "brands");
}

export async function getVehicleModels(): Promise<VehicleModel[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const rows = must(await db().from("vehicle_models").select("*").eq("is_active", true).order("name"), "models");
  return rows.map((m) => ({
    id: m.id,
    brandId: m.brand_id,
    name: m.name,
    category: m.category as VehicleCategory,
    yearFrom: m.year_from,
    yearTo: m.year_to,
    assetUrl: m.asset_url,
    shape: m.shape ?? undefined,
  }));
}

export async function getModifications(): Promise<ModOption[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const s = db();
  const [mods, res] = await Promise.all([
    s.from("modifications").select("*").order("sort_order"),
    s.from("modification_restrictions").select("*"),
  ]);
  const restrictions = must(res, "restrictions");
  return must(mods, "modifications").map((m) => {
    const restricted: Record<string, string> = {};
    for (const r of restrictions) if (r.grp === m.grp && r.modification_id === m.id) restricted[r.model_id] = r.reason;
    return {
      id: m.id,
      group: m.grp as ModGroup,
      name: m.name,
      hex: m.hex ?? undefined,
      finish: m.finish ?? undefined,
      prices: { sedan: Number(m.price_sedan), crossover: Number(m.price_crossover), suv: Number(m.price_suv) },
      enabled: m.enabled,
      unavailableReason: m.unavailable_reason ?? undefined,
      appliesTo: m.applies_to ?? undefined,
      restrictedModels: Object.keys(restricted).length ? restricted : undefined,
      isDefault: m.is_default || undefined,
    };
  });
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const rows = must(await db().from("faqs").select("*").order("sort_order"), "faqs");
  return rows.map((f) => ({ id: f.id, question: f.question, answer: f.answer, sortOrder: f.sort_order }));
}

export async function getGallery(): Promise<{ items: GalleryItem[]; categories: GalleryCategory[] }> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const s = db();
  const [items, cats] = await Promise.all([s.from("gallery_items").select("*").order("id"), s.from("gallery_categories").select("*")]);
  return {
    items: must(items, "gallery")
      .sort((a, b) => Number(a.is_demo) - Number(b.is_demo) || b.id.localeCompare(a.id))
      .map((g) => ({
      id: g.id,
      title: g.title,
      category: g.category,
      beforeUrl: g.before_url,
      afterUrl: g.after_url,
      isDemo: g.is_demo,
    })),
    categories: must(cats, "gallery categories").map((c) => ({ id: c.id, name: c.name })),
  };
}
