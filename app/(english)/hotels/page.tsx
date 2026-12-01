import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import HotelDirectory from "@/components/HotelDirectory";
import PageHeader from "@/components/PageHeader";
import { hotels, hotelDistricts } from "@/data/hotels";
import { hotelCopy, hotelLocale } from "@/lib/hotel-copy";
import { localePath } from "@/lib/i18n/config";
import { absoluteUrl, breadcrumbSchema, createMetadata, jsonLdScript } from "@/lib/seo";

type Props = { params?: Promise<{ locale?: string; slug?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = hotelCopy(hotelLocale((await params)?.locale));
  return createMetadata({ title: `${t.title} | Katpana Desert Tour`, description: t.metaDescription, path: "/hotels", image: "/images/places/katapana-desert.jpg", imageAlt: "Katpana Desert landscape near Skardu" });
}

export default async function HotelsPage({ params }: Props) {
  const locale = hotelLocale((await params)?.locale);
  const t = hotelCopy(locale);
  const crumbs = [{ label: t.home, href: localePath(locale) }, { label: t.directory, href: localePath(locale, "/hotels/") }];
  const schema = { "@context": "https://schema.org", "@type": "ItemList", name: t.directory, numberOfItems: hotels.length, itemListElement: hotels.map((hotel, index) => ({ "@type": "ListItem", position: index + 1, name: hotel.name, url: absoluteUrl(localePath(locale, `/hotels/${hotel.slug}`)) })) };
  return <main id="main-content" tabIndex={-1} className="min-h-screen overflow-hidden bg-skardu-void text-skardu-snow">
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} /><script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(crumbs))} /><PageHeader locale={locale} />
    <section className="px-5 pb-20 pt-32 lg:px-8"><div className="mx-auto max-w-7xl">
      <div className="grid items-center gap-10 lg:grid-cols-2"><div><p className="text-xs font-black uppercase tracking-[0.24em] text-skardu-gold">{t.eyebrow}</p><h1 className="mt-4 font-display text-5xl font-bold leading-none md:text-7xl">{t.title}</h1><p className="mt-6 text-lg leading-8 text-skardu-ash">{t.intro}</p><p className="mt-4 text-sm leading-7 text-skardu-ash">{t.unverified}</p></div><figure><Image src="/images/places/katapana-desert.jpg" alt={t.landscape} width={900} height={600} priority className="aspect-[4/3] w-full rounded-2xl object-cover" /><figcaption className="mt-2 text-xs text-skardu-ash">{t.landscape} <Link href={localePath(locale, "/image-credits/")} className="underline">{t.imageCredit}</Link></figcaption></figure></div>
      <section aria-labelledby="directory-title" className="mt-16"><h2 id="directory-title" className="font-display text-4xl font-bold">{t.find}</h2><p className="mb-7 mt-3 text-skardu-ash">{t.filterIntro}</p><HotelDirectory hotels={hotels} districts={hotelDistricts} locale={locale} copy={t} /></section>
      <section className="mt-16 border-t border-skardu-mist pt-10"><h2 className="font-display text-4xl font-bold">{t.planning}</h2><p className="mt-4 max-w-4xl text-lg leading-8 text-skardu-ash">{t.planningText}</p><div className="mt-4 flex gap-5"><Link href={localePath(locale, "/travel-guides/")} className="text-skardu-teal underline">{t.travelGuides}</Link><Link href={localePath(locale, "/contact/")} className="text-skardu-teal underline">{t.contactUs}</Link></div></section>
    </div></section><Footer locale={locale} />
  </main>;
}
