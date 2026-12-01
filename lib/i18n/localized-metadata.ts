import { BRAND_NAME } from "@/constants/brand";
import { translateText, type Translation } from "./translate";

/** Keep the business name recognizable while translating a page's title. */
export function localizedMetadataText(text: string, translation: Translation, key: string): string {
  const translated = translateText(text, translation);
  if (key !== "title" || !text.trimEnd().endsWith(`| ${BRAND_NAME}`)) return translated;
  if (translated.trimEnd().endsWith(`| ${BRAND_NAME}`)) return translated;

  const parts = translated.split("|");
  // Only replace an unambiguous one-line suffix. Keep unusual/malformed
  // translations intact so content errors remain visible for editorial review.
  if (parts.length === 2 && parts[0].trim() && parts[1].trim() && !/[\r\n]/.test(translated)) {
    return `${parts[0].trim()} | ${BRAND_NAME}`;
  }
  return `${translated.trimEnd()} | ${BRAND_NAME}`;
}
