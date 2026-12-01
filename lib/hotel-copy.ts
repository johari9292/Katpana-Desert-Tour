import translations from "@/data/hotel-copy.json";
import { isLocale, type Locale } from "@/lib/i18n/config";

export type HotelCopy = typeof translations.en;
export function hotelLocale(value?: string): Locale { return value && isLocale(value) ? value : "en"; }
export function hotelCopy(locale: Locale): HotelCopy { return translations[locale] || translations.en; }
