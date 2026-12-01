import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import HotelDirectory from "@/components/HotelDirectory";
import PageHeader from "@/components/PageHeader";
import { hotels, hotelDistricts } from "@/data/hotels";
import { absoluteUrl, breadcrumbSchema, createMetadata, jsonLdScript } from "@/lib/seo";

export const metadata: Metadata = { ...createMetadata({ title: "Hotels and Resorts in Gilgit-Baltistan | Katpana Desert Tour", description: "Explore hotels and resorts in Skardu, Hunza, Astore, Gilgit and beyond. Search our directory and contact properties to check availability.", path: "/hotels", image: "/images/places/katapana-desert.jpg", imageAlt: "Katpana Desert landscape near Skardu" }), alternates: { canonical: absoluteUrl("/hotels") } };

const crumbs = [{ label: "Home", href: "/" }, { label: "Hotels and resorts", href: "/hotels/" }];
const schema = { "@context": "https://schema.org", "@type": "ItemList", name: "Hotels and resorts directory", numberOfItems: hotels.length, itemListElement: hotels.map((hotel, index) => ({ "@type": "ListItem", position: index + 1, name: hotel.name, url: absoluteUrl(`/hotels/${hotel.slug}`) })) };

export default function HotelsPage() {
  return <main id="main-content" tabIndex={-1} className="min-h-screen overflow-hidden bg-skardu-void text-skardu-snow">
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(crumbs))} />
    <PageHeader />
    <section className="px-5 pb-20 pt-32 lg:px-8"><div className="mx-auto max-w-7xl">
      <div className="grid items-center gap-10 lg:grid-cols-2"><div><p className="text-xs font-black uppercase tracking-[0.24em] text-skardu-gold">Stay in the mountains</p><h1 className="mt-4 font-display text-5xl font-bold leading-none md:text-7xl">Hotels and resorts in Gilgit-Baltistan</h1><p className="mt-6 text-lg leading-8 text-skardu-ash">Find a place to stay in Skardu, Hunza, Astore and beyond. Browse {hotels.length} properties from our supplied directory and plan your journey with local guidance.</p><p className="mt-4 text-sm leading-7 text-skardu-ash">Listings are based on the supplied directory and have not all been independently verified. Contact the property to confirm its location, facilities, rates and availability.</p></div><figure><Image src="/images/places/katapana-desert.jpg" alt="Katpana Desert landscape near Skardu" width={900} height={600} priority className="aspect-[4/3] w-full rounded-2xl object-cover" /><figcaption className="mt-2 text-xs text-skardu-ash">Katpana Desert, Skardu — regional scenery, not a hotel. <Link href="/image-credits/" className="underline">Image credit</Link></figcaption></figure></div>
      <section aria-labelledby="directory-title" className="mt-16"><h2 id="directory-title" className="font-display text-4xl font-bold">Find a property</h2><p className="mb-7 mt-3 text-skardu-ash">Search by name or narrow the directory by district.</p><HotelDirectory hotels={hotels} districts={hotelDistricts} /></section>
      <section className="mt-16 border-t border-skardu-mist pt-10"><h2 className="font-display text-4xl font-bold">Planning your stay</h2><p className="mt-4 max-w-4xl text-lg leading-8 text-skardu-ash">Ask each property about the exact address, room configuration, accessibility, meals and cancellation terms before you book. Mountain road conditions and travel times can change with the season. Explore our <Link href="/travel-guides/" className="text-skardu-teal underline">travel guides</Link> or <Link href="/contact/" className="text-skardu-teal underline">contact our team</Link> for help planning the rest of your trip.</p></section>
    </div></section><Footer />
  </main>;
}
