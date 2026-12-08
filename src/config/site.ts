/**
 * Site-wide configuration. In the backend phase these values move to the
 * `system_settings` table and become editable from the admin panel.
 * ALL contact values below are PLACEHOLDERS, not real business details.
 */
export const siteConfig = {
  name: "Glossify",
  tagline: "Premium avtomobil baxımı",
  city: "Sumqayıt",
  country: "Azərbaycan",
  currency: "AZN",
  currencySymbol: "₼",
  locale: "az",
  // Static on purpose: Next 16 forbids reading the current time during prerender.
  copyrightYear: 2026,
  contact: {
    phone: "+994 00 000 00 00",
    phoneHref: "tel:+994000000000",
    email: "info@glossify.example",
    // null = not configured yet; the UI hides the link instead of showing a dead one.
    whatsapp: null as string | null,
    instagram: null as string | null,
    facebook: null as string | null,
    tiktok: null as string | null,
  },
  isDemoData: true,
} as const;
