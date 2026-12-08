import { az, type Dictionary } from "./az";

/** Only Azerbaijani for now; extend this map when more languages are added. */
const dictionaries: Record<string, Dictionary> = { az };

export const defaultLocale = "az";

export function getDictionary(locale: string = defaultLocale): Dictionary {
  return dictionaries[locale] ?? az;
}

/** Convenience handle for server and client components while there is a single locale. */
export const t = getDictionary();
