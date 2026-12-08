import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { buildWhatsAppURL, WHATSAPP_MAIN } from "@/constants/contact";
import { getHotel, hotels, hotelSource } from "@/data/hotels";
import { hotelLocality, hotelPhoto } from "@/data/hotel-evidence";
import { hotelCopy, hotelLocale } from "@/lib/hotel-copy";
import { localePath } from "@/lib/i18n/config";
import { absoluteUrl, breadcrumbSchema, createMetadata, jsonLdScript } from "@/lib/seo";

type Props = { params: Promise<{ slug: string; locale?: string }> };
export function generateStaticParams() { return hotels.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale: value } = await params;
  const hotel = getHotel(slug);
  if (!hotel) return {};
  const t = hotelCopy(hotelLocale(value));
  const photo = hotelPhoto(hotel);
  const location = hotel.district === "Location not specified" ? "" : `, ${hotel.district}`;
  return createMetadata({ title: `${hotel.name}${location} | ${t.directory}`, description: `${hotel.name}${location} — ${hotel.phones.length ? t.hotelMeta : t.details}.`, path: `/hotels/${hotel.slug}`, image: photo?.src || "/images/places/katapana-desert.jpg", imageAlt: photo?.title || t.landscape });
}

export default async function HotelPage({ params }: Props) {
  const { slug, locale: value } = await params;
  const locale = hotelLocale(value);
  const t = hotelCopy(locale);
  const hotel = getHotel(slug);
  if (!hotel) notFound();
  const source = hotelSource(hotel);
  const photo = hotelPhoto(hotel);
  const locality = hotelLocality(hotel);
  const path = localePath(locale, `/hotels/${hotel.slug}/`);
  const breadcrumbs = [{ label: t.home, href: localePath(locale) }, { label: t.directory, href: localePath(locale, "/hotels/") }, { label: hotel.name, href: path }];
  const hotelSchema = { "@context": "https://schema.org", "@type": "LodgingBusiness", name: hotel.name, url: absoluteUrl(path), ...(hotel.district !== "Location not specified" ? { address: { "@type": "PostalAddress", addressLocality: locality, addressRegion: hotel.district, addressCountry: "PK" } } : {}), ...(hotel.phones[0] ? { telephone: hotel.phones[0] } : {}), ...(source ? { sameAs: source.url } : {}), ...(photo ? { image: absoluteUrl(photo.src) } : {}) };
  const whatsapp = buildWhatsAppURL(WHATSAPP_MAIN, `Hello, I would like help planning a stay at ${hotel.name} in ${hotel.district}.`);
  const related = hotels.filter((item) => item.district === hotel.district && item.slug !== hotel.slug).slice(0, 4);
  const mapQuery = [hotel.name, locality || (hotel.district === "Location not specified" ? "" : hotel.district), "Pakistan"].filter(Boolean).join(", ");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  return <main id="main-content" tabIndex={-1} className="min-h-screen overflow-hidden bg-skardu-void text-skardu-snow">
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(hotelSchema)} /><script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(breadcrumbs))} />
    <PageHeader locale={locale} /><article className="px-5 pb-20 pt-32 lg:px-8"><div className="mx-auto max-w-5xl"><Breadcrumbs items={breadcrumbs} />
      <p className="mt-8 text-xs font-black uppercase tracking-[0.2em] text-skardu-gold">{t.directory} · {hotel.district === "Location not specified" ? t.locationUnknown : hotel.district}</p><h1 className="mt-4 font-display text-5xl font-bold leading-none md:text-7xl">{hotel.name}</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-skardu-ash">{t.listed} {t.confirm}</p>
      {photo && <figure className="mt-9"><Image src={photo.src} alt={photo.title} width={1200} height={800} className="aspect-video w-full rounded-2xl object-cover" /><figcaption className="mt-2 text-sm text-skardu-ash">{photo.title} — {photo.author}. <a href={photo.source} target="_blank" rel="noopener noreferrer" className="underline">Wikimedia Commons</a> · <a href={photo.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">{photo.licence}</a>. {t.photoModified}</figcaption></figure>}
      <div className="mt-10 grid gap-5 md:grid-cols-2"><section className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-6"><h2 className="font-display text-3xl font-bold">{t.details}</h2><dl className="mt-5 grid gap-4 text-base leading-7"><div><dt className="font-bold text-skardu-snow">{t.district}</dt><dd className="text-skardu-ash">{hotel.district === "Location not specified" ? t.locationUnknown : hotel.district}</dd></div>{locality && <div><dt className="font-bold text-skardu-snow">{t.location}</dt><dd className="text-skardu-ash">{locality}</dd></div>}{hotel.addresses.map((address) => <div key={address}><dt className="font-bold text-skardu-snow">{t.address}</dt><dd className="text-skardu-ash">{address}</dd></div>)}{hotel.phones.length > 0 && <div><dt className="font-bold text-skardu-snow">{t.contact}</dt><dd dir="ltr" className="text-skardu-ash">{hotel.phones.map((phone) => <span key={phone} className="block">{phone}</span>)}</dd></div>}</dl><p className="mt-5 text-sm leading-6 text-skardu-ash">{t.mayBeOutdated}</p><a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-skardu-teal underline">{t.mapSearch}</a><p className="mt-2 text-sm leading-6 text-skardu-ash">{t.mapCaution}</p></section>
      <section className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-6"><h2 className="font-display text-3xl font-bold">{t.plan}</h2><p className="mt-5 leading-7 text-skardu-ash">{t.planText}</p><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#25D366] px-6 py-3 font-bold text-skardu-void">{t.ask}</a>{source && <p className="mt-5 text-sm leading-6 text-skardu-ash">{t.further}: <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-skardu-teal underline">{source.label}</a>.</p>}</section></div>
      {related.length > 0 && <section className="mt-14 border-t border-skardu-mist pt-10"><h2 className="font-display text-4xl font-bold">{t.more}</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{related.map((item) => <li key={item.slug}><Link href={localePath(locale, `/hotels/${item.slug}/`)} className="block rounded-xl border border-skardu-mist p-4 font-bold text-skardu-snow hover:border-skardu-gold">{item.name}</Link></li>)}</ul></section>}
      <p className="mt-10 text-sm leading-6 text-skardu-ash">{t.source}</p>
    </div></article><Footer locale={locale} />
  </main>;
}
