import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { buildWhatsAppURL, WHATSAPP_MAIN } from "@/constants/contact";
import { getHotel, hotels, hotelSource } from "@/data/hotels";
import { absoluteUrl, breadcrumbSchema, createMetadata, jsonLdScript } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return hotels.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = getHotel((await params).slug);
  if (!hotel) return {};
  const path = `/hotels/${hotel.slug}`;
  return { ...createMetadata({ title: `${hotel.name}, ${hotel.district} | Hotels | Katpana Desert Tour`, description: `Find the directory listing for ${hotel.name} in ${hotel.district}, including available contact details and travel planning information.`, path, image: "/images/places/katapana-desert.jpg", imageAlt: "Katpana Desert landscape near Skardu" }), alternates: { canonical: absoluteUrl(path) } };
}

export default async function HotelPage({ params }: Props) {
  const hotel = getHotel((await params).slug);
  if (!hotel) notFound();
  const source = hotelSource(hotel);
  const path = `/hotels/${hotel.slug}/`;
  const breadcrumbs = [{ label: "Home", href: "/" }, { label: "Hotels and resorts", href: "/hotels/" }, { label: hotel.name, href: path }];
  const hotelSchema = { "@context": "https://schema.org", "@type": "LodgingBusiness", name: hotel.name, url: absoluteUrl(path), ...(hotel.district !== "Location not specified" ? { address: { "@type": "PostalAddress", addressRegion: hotel.district, addressCountry: "PK" } } : {}), ...(hotel.phones[0] ? { telephone: hotel.phones[0] } : {}), ...(source ? { sameAs: source.url } : {}) };
  const whatsapp = buildWhatsAppURL(WHATSAPP_MAIN, `Hello, I would like help planning a stay at ${hotel.name} in ${hotel.district}.`);
  const related = hotels.filter((item) => item.district === hotel.district && item.slug !== hotel.slug).slice(0, 4);
  return <main id="main-content" tabIndex={-1} className="min-h-screen overflow-hidden bg-skardu-void text-skardu-snow">
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(hotelSchema)} />
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(breadcrumbs))} />
    <PageHeader /><article className="px-5 pb-20 pt-32 lg:px-8"><div className="mx-auto max-w-5xl"><Breadcrumbs items={breadcrumbs} />
      <p className="mt-8 text-xs font-black uppercase tracking-[0.2em] text-skardu-gold">Hotel directory · {hotel.district}</p><h1 className="mt-4 font-display text-5xl font-bold leading-none md:text-7xl">{hotel.name}</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-skardu-ash">{hotel.name} is listed in our supplied accommodation directory{hotel.district !== "Location not specified" ? ` under ${hotel.district}` : ""}. {source?.description || "Contact the property to confirm the exact location and what is available for your stay."}</p>
      {hotel.name.toLowerCase() === "serena khaplu palace & residence" && <figure className="mt-9"><Image src="/images/places/khaplu-palace.jpg" alt="Entrance of Khaplu Palace" width={1200} height={800} className="aspect-video w-full rounded-2xl object-cover" /><figcaption className="mt-2 text-sm text-skardu-ash">Khaplu Palace. <Link href="/image-credits/" className="underline">Photograph and licence details</Link></figcaption></figure>}
      {hotel.name.toLowerCase() === "shigar fort residence" && <figure className="mt-9"><Image src="/images/places/shigar-fort-valley.jpg" alt="Shigar Fort in Shigar Valley" width={1200} height={800} className="aspect-video w-full rounded-2xl object-cover" /><figcaption className="mt-2 text-sm text-skardu-ash">Shigar Fort. <Link href="/image-credits/" className="underline">Photograph and licence details</Link></figcaption></figure>}
      <div className="mt-10 grid gap-5 md:grid-cols-2"><section className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-6"><h2 className="font-display text-3xl font-bold">Listing details</h2><dl className="mt-5 grid gap-4 text-base leading-7"><div><dt className="font-bold text-skardu-snow">District</dt><dd className="text-skardu-ash">{hotel.district}</dd></div>{hotel.addresses.map((address) => <div key={address}><dt className="font-bold text-skardu-snow">Address in directory</dt><dd className="text-skardu-ash">{address}</dd></div>)}{hotel.phones.length > 0 && <div><dt className="font-bold text-skardu-snow">Contact in directory</dt><dd className="text-skardu-ash">{hotel.phones.map((phone) => <span key={phone} className="block">{phone}</span>)}</dd></div>}</dl><p className="mt-5 text-sm leading-6 text-skardu-ash">Directory details may be out of date. Please confirm the number, location, facilities, availability and price directly before booking.</p></section>
      <section className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-6"><h2 className="font-display text-3xl font-bold">Plan your stay</h2><p className="mt-5 leading-7 text-skardu-ash">Tell us your dates, group size and travel plans if you would like help arranging an itinerary around {hotel.district}.</p><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#25D366] px-6 py-3 font-bold text-skardu-void">Ask our trip planners</a>{source && <p className="mt-5 text-sm leading-6 text-skardu-ash">Further information: <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-skardu-teal underline">{source.label}</a>.</p>}</section></div>
      {related.length > 0 && <section className="mt-14 border-t border-skardu-mist pt-10"><h2 className="font-display text-4xl font-bold">More stays in {hotel.district}</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{related.map((item) => <li key={item.slug}><Link href={`/hotels/${item.slug}/`} className="block rounded-xl border border-skardu-mist p-4 font-bold text-skardu-snow hover:border-skardu-gold">{item.name}</Link></li>)}</ul></section>}
      <p className="mt-10 text-sm leading-6 text-skardu-ash">Source: accommodation list supplied to Katpana Desert Tour. Listing details are not a confirmation of a booking or an endorsement.</p>
    </div></article><Footer />
  </main>;
}
