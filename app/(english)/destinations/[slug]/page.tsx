import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import MobileBookingBar from "@/components/MobileBookingBar";
import PageHeader from "@/components/PageHeader";
import TrackedLink from "@/components/TrackedLink";
import { BRAND_NAME } from "@/constants/brand";
import { buildWhatsAppURL, WHATSAPP_MAIN } from "@/constants/contact";
import { destinations, getDestinationBySlug, getRelatedDestinations } from "@/data/destinations";
import { tourPackages } from "@/data/tours";
import { imageAltFor } from "@/lib/image-alt";
import { absoluteUrl, breadcrumbSchema, createMetadata, jsonLdScript } from "@/lib/seo";

interface DestinationPageProps {
  params: Promise<{
    slug: string;
    locale?: string;
  }>;
}

export function generateStaticParams() {
  return destinations.map((destination) => ({
    slug: destination.slug
  }));
}

export async function generateMetadata({ params }: DestinationPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const destination = getDestinationBySlug(slug);

  if (!destination) {
    return {
      title: `Destination | ${BRAND_NAME}`,
      description: "Northern Pakistan travel destination."
    };
  }

  const isEnglishKatpana = slug === "katpana-desert-skardu" && (!locale || locale === "en");
  const isEnglishKachura = slug === "upper-kachura-lake" && (!locale || locale === "en");
  return createMetadata({
    title: isEnglishKatpana ? "Katpana Desert Skardu: Cold Desert Travel Guide" : destination.metaTitle ?? `${destination.primaryKeyword ?? destination.name} Guide | ${BRAND_NAME}`,
    description: isEnglishKatpana ? "Explore Katpana Desert in Skardu: plan for cold-desert weather, sunrise and sunset, Katpana Lake and locally planned tours." : isEnglishKachura ? "Plan your Upper Kachura Lake visit from Skardu, including the village walk, boating, autumn views and seasonal travel tips." : destination.metaDescription ?? `${destination.primaryKeyword ?? destination.name} guide with route tips, best season, activities and Skardu travel advice. Explore.`,
    path: destination.canonicalPath ?? `/destinations/${destination.slug}`,
    image: destination.image,
    imageAlt: destination.imageAlt ?? `${destination.name} destination guide in Skardu Gilgit-Baltistan Pakistan`,
    type: "article"
  });
}

export default async function DestinationPage({ params }: DestinationPageProps) {
  const { slug, locale } = await params;
  const destination = getDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  const isEnglishKatpana = slug === "katpana-desert-skardu" && (!locale || locale === "en");
  const overview = isEnglishKatpana
    ? "Katpana Desert is a cold desert near Skardu Airport, known for dunes, lake views and mountain backdrops. Plan your visit around daylight, changing weather and local road access."
    : destination.overview;
  const relatedDestinations = getRelatedDestinations(destination, 3);
  const relatedTours = tourPackages
    .filter((tour) => tour.region.toLowerCase().includes(destination.region.toLowerCase().split(" ")[0]))
    .slice(0, 3);
  const destinationUrl = absoluteUrl(destination.canonicalPath ?? `/destinations/${destination.slug}`);
  const destinationFaqs = isEnglishKatpana ? katpanaFaqs : destination.faqs ?? buildDestinationFaqs(destination);
  const whatsappUrl = buildWhatsAppURL(
    WHATSAPP_MAIN,
    `Hi ${BRAND_NAME}, I want to include ${destination.name} in a private itinerary. Please ask for my dates, group size and route priorities.`
  );
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Destinations", href: "/destinations/" },
    { label: destination.primaryKeyword ?? destination.name, href: destination.canonicalPath ?? `/destinations/${destination.slug}/` }
  ];

  const destinationSchema = {
    "@context": "https://schema.org",
    "@type": isEnglishKatpana ? "TouristAttraction" : "TouristDestination",
    "@id": `${destinationUrl}#destination`,
    name: destination.name,
    description: overview,
    image: absoluteUrl(destination.image),
    url: destinationUrl,
    ...(isEnglishKatpana ? {
      address: { "@type": "PostalAddress", addressLocality: "Skardu", addressRegion: "Gilgit-Baltistan", addressCountry: "PK" },
      geo: { "@type": "GeoCoordinates", latitude: 35.31597493, longitude: 75.59970428 }
    } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": destinationUrl
    },
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: `${destination.region}, Pakistan`
    },
    touristType: destination.idealFor,
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${destination.name}, ${destination.region}, Pakistan`)}`
  };

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen overflow-hidden bg-skardu-void text-skardu-snow">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(destinationSchema)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(breadcrumbs))} />
      {isEnglishKatpana && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: destinationFaqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } }))
      })} />}
      <PageHeader />
      <article className="px-5 pb-20 pt-32 lg:px-8 lg:pb-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(280px,0.28fr)]">
          <div>
            <Breadcrumbs items={breadcrumbs} />
            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-black uppercase tracking-[0.16em]">
              <span className="rounded-full bg-skardu-gold px-3 py-1 text-skardu-void">{destination.type}</span>
              <span className="text-skardu-ash">{destination.region}</span>
            </div>
            <h1 className="mt-5 font-display text-5xl font-bold leading-none text-skardu-snow md:text-7xl">{destination.name}</h1>
            {isEnglishKatpana ? (
              <section aria-label="Quick answer" className="mt-6">
                <h2 className="text-sm font-black uppercase tracking-[0.14em] text-skardu-gold">Quick answer</h2>
                <p className="mt-2 text-xl leading-9 text-skardu-ash">{overview} May to October is the regional tourism department’s recommended period; winter snow and road access vary.</p>
              </section>
            ) : <p className="mt-6 text-xl leading-9 text-skardu-ash">{overview}</p>}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <TrackedLink
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                eventName="whatsapp_click"
                eventData={{ placement: "destination_hero", context: destination.slug }}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#25D366] px-6 py-3 text-sm font-black uppercase tracking-[0.14em] text-skardu-void"
              >
                Ask about this route
              </TrackedLink>
              <Link
                href="/contact/"
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-skardu-teal px-6 py-3 text-sm font-black uppercase tracking-[0.14em] text-skardu-snow"
              >
                Customize itinerary
              </Link>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-skardu-mist bg-skardu-stone/65">
              <Image
                src={destination.image}
                alt={imageAltFor(destination.image)}
                width={1536}
                height={864}
                sizes="(max-width: 768px) 100vw, 70vw"
                className="aspect-video w-full object-cover opacity-80"
              />
            </div>

            <section className="mt-12">
              <h2 className="font-display text-4xl font-bold leading-tight text-skardu-snow">Why visit {destination.name}</h2>
              <p className="mt-4 text-lg leading-9 text-skardu-ash">{destination.travelNote}</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {destination.highlights.map((highlight) => (
                  <p key={highlight} className="rounded-2xl border border-skardu-mist bg-skardu-stone/70 p-5 text-sm leading-6 text-skardu-ash">
                    {highlight}
                  </p>
                ))}
              </div>
            </section>

            <section className="mt-12">
              <h2 className="font-display text-4xl font-bold leading-tight text-skardu-snow">Activities and best season</h2>
              <p className="mt-4 text-lg leading-9 text-skardu-ash">Best season: {destination.bestSeason}.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {destination.activities.map((activity) => (
                  <span key={activity} className="rounded-full border border-skardu-mist px-3 py-1 text-xs font-bold text-skardu-ash">
                    {activity}
                  </span>
                ))}
              </div>
            </section>

            {destination.slug === "katpana-desert-skardu" ? (
              <section className="mt-12" aria-labelledby="katpana-visit-planning">
                <h2 id="katpana-visit-planning" className="font-display text-4xl font-bold leading-tight text-skardu-snow">Plan your Katpana Desert visit</h2>
                {isEnglishKatpana && <div className="mt-5 overflow-x-auto"><table className="w-full border-collapse text-left text-base leading-7 text-skardu-ash">
                  <caption className="pb-3 text-left font-bold text-skardu-snow">Katpana Desert: key facts</caption>
                  <tbody>
                    <tr className="border-b border-skardu-mist"><th scope="row" className="py-3 pr-5 text-skardu-snow">Location</th><td className="py-3">Skardu, Gilgit-Baltistan, Pakistan; near Skardu Airport.</td></tr>
                    <tr className="border-b border-skardu-mist"><th scope="row" className="py-3 pr-5 text-skardu-snow">Map reference</th><td className="py-3">35.31597493, 75.59970428, according to the Gilgit-Baltistan Tourism Department.</td></tr>
                    <tr className="border-b border-skardu-mist"><th scope="row" className="py-3 pr-5 text-skardu-snow">Season</th><td className="py-3">May to October is recommended by the tourism department; winter snow is possible, not guaranteed.</td></tr>
                    <tr className="border-b border-skardu-mist"><th scope="row" className="py-3 pr-5 text-skardu-snow">Fees and stays</th><td className="py-3">Confirm current access, fees, camping permission and accommodation availability locally before booking.</td></tr>
                  </tbody>
                </table></div>}
                <div className="mt-4 space-y-4 text-lg leading-9 text-skardu-ash">
                  <p>Katpana is near Skardu Airport and can be reached from Skardu by road. Confirm the pickup point and current access with your driver before setting out.</p>
                  <p>The Gilgit-Baltistan Tourism Department recommends May to October for a visit. Winter can bring snow to the dunes, but snowfall and road conditions vary; check locally before travelling.</p>
                  <p>For dune and mountain photographs, consider sunrise or sunset and allow time for changing light. Take warm layers, protect your camera from sand, and ask permission before photographing people.</p>
                  <p>For a private trip, share your dates, group size and preferred stops, then confirm the vehicle, pickup, entry fees and any hotel or meal inclusions in writing.</p>
                </div>
                <div className="mt-6 flex flex-col items-start gap-3 font-bold text-skardu-gold">
                  <Link href="/tours/katpana-desert-skardu-highlights-tour/" className="underline underline-offset-4">Katpana Desert and Skardu Highlights Tour</Link>
                  <Link href="/skardu-travel-guide/" className="underline underline-offset-4">Skardu travel guide</Link>
                  <Link href="/blog/skardu-weather-month-by-month/" className="underline underline-offset-4">Skardu weather month by month</Link>
                  <Link href="/tours/jeep-safari-skardu/" className="underline underline-offset-4">Skardu Jeep Safari Guide and 4x4 Tour</Link>
                  <a href="https://e-tourism.visitgilgitbaltistan.gov.pk/tourist-destinations/katpana-desert" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Gilgit-Baltistan Tourism Department: Katpana Desert</a>
                </div>
              </section>
            ) : null}

            <section className="mt-12">
              <h2 className="font-display text-4xl font-bold leading-tight text-skardu-snow">Ideal for</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {destination.idealFor.map((item) => (
                  <p key={item} className="rounded-2xl border border-skardu-mist bg-skardu-stone/70 p-5 text-sm font-bold uppercase tracking-[0.14em] text-skardu-ash">
                    {item}
                  </p>
                ))}
              </div>
            </section>

            <section className="mt-12 border-t border-skardu-mist pt-10">
              <h2 className="font-display text-4xl font-bold text-skardu-snow">Frequently asked questions</h2>
              <div className="mt-6 grid gap-4">
                {destinationFaqs.map((faq) => (
                  <details key={faq.question} className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5">
                    <summary className="cursor-pointer font-bold text-skardu-snow">{faq.question}</summary>
                    <p className="mt-3 leading-7 text-skardu-ash">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5">
              <h2 className="font-display text-3xl font-bold text-skardu-snow">Related destinations</h2>
              <div className="mt-5 grid gap-4">
                {(destination.relatedLinks ?? []).map((related) => (
                  <Link key={related.href} href={related.href} className="block border-t border-skardu-mist pt-4 first:border-t-0 first:pt-0">
                    <span className="mt-2 block font-bold leading-snug text-skardu-snow">{related.label}</span>
                  </Link>
                ))}
                {relatedDestinations.map((related) => (
                  <Link key={related.slug} href={`/destinations/${related.slug}/`} className="block border-t border-skardu-mist pt-4 first:border-t-0 first:pt-0">
                    <span className="text-xs font-black uppercase tracking-[0.16em] text-skardu-gold">{related.type}</span>
                    <span className="mt-2 block font-bold leading-snug text-skardu-snow">{related.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {relatedTours.length ? (
              <div className="mt-5 rounded-2xl border border-skardu-mist bg-skardu-stone/65 p-5">
                <h2 className="font-display text-3xl font-bold text-skardu-snow">Matching tours</h2>
                <div className="mt-5 grid gap-4">
                  {relatedTours.map((tour) => (
                    <Link key={tour.slug} href={`/tours/${tour.slug}/`} className="block border-t border-skardu-mist pt-4 first:border-t-0 first:pt-0">
                      <span className="text-xs font-black uppercase tracking-[0.16em] text-skardu-gold">{tour.duration}</span>
                      <span className="mt-2 block font-bold leading-snug text-skardu-snow">{tour.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <Link
              href="/tours/"
              className="mt-5 block rounded-full bg-skardu-gold px-6 py-3 text-center text-sm font-black uppercase tracking-[0.16em] text-skardu-void"
            >
              See tour packages
            </Link>
          </aside>
        </div>
      </article>
      <Footer />
      <MobileBookingBar whatsappUrl={whatsappUrl} context={`destination_${destination.slug}`} customizeHref="/contact/" />
    </main>
  );
}

function buildDestinationFaqs(destination: NonNullable<ReturnType<typeof getDestinationBySlug>>) {
  return [
    {
      question: `What is ${destination.name} known for?`,
      answer:
        `${destination.name} is known for ${destination.highlights.slice(0, 3).join(", ").toLowerCase()}. It works well for ${destination.idealFor.slice(0, 3).join(", ").toLowerCase()} who want a practical Skardu or Gilgit-Baltistan route with local timing advice.`
    },
    {
      question: `What is the best time to visit ${destination.name}?`,
      answer:
        `The best time to visit ${destination.name} is ${destination.bestSeason}. Weather can still change in mountain areas, so confirm road access before departure and keep warm layers, water, and a flexible schedule in the vehicle.`
    },
    {
      question: `Can families visit ${destination.name}?`,
      answer:
        `Families can visit ${destination.name} when the route, vehicle, food stops, and daily timing match the group. Keep children close near water, cliffs, or roads, and choose private transport if you need flexible stops and shorter travel pressure.`
    },
    {
      question: `How should I plan transport for ${destination.name}?`,
      answer:
        `Use a regular car for easier city, lake, and heritage routes, but choose a jeep or strong 4x4 for rough tracks, high plateaus, and remote valley roads. A local driver helps with road updates, safe stops, and realistic return timing.`
    },
    {
      question: `Can ${destination.name} be added to a Skardu tour package?`,
      answer:
        `Yes, ${destination.name} can be added to a Skardu tour package with hotels, airport pickup, private car planning, and nearby attractions. Share your travel dates, group size, and comfort level so the route can be matched to the season.`
    }
  ];
}

const katpanaFaqs = [
  { question: "What is the best time to visit Katpana Desert?", answer: "The Gilgit-Baltistan Tourism Department recommends May to October. Winter can offer snow-covered dunes, but snowfall and road access change with conditions." },
  { question: "How far is Katpana Desert from Skardu Airport?", answer: "Katpana is near Skardu Airport. The tourism department describes it as minutes away, but the distance and travel time depend on your starting point, chosen stop and road conditions." },
  { question: "What is the altitude of Katpana Desert?", answer: "Katpana is a high-altitude desert near Skardu. The regional tourism department does not give an exact elevation for the desert in its destination listing, and the terrain varies." },
  { question: "Can I camp or find hotels near Katpana Desert?", answer: "Accommodation is available in the wider Skardu area. For camping or glamping, confirm current availability, landowner permission, facilities and the full price with the provider before booking." },
  { question: "Does Katpana Desert get snow in winter?", answer: "Winter can bring snow to the dunes, but it is not guaranteed. Check the forecast and local road access before travelling and take warm layers." },
  { question: "Is there an entry fee for Katpana Desert?", answer: "Fees can depend on the specific site, activity or provider. Confirm current access charges and any vehicle, parking or activity fees before your visit." }
];
