import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SEOGuidePage from "@/components/SEOGuidePage";
import { blogPages, getSeoPageBySlug } from "@/data/seo";
import { createSeoPageMetadata } from "@/lib/seo";

interface BlogPageProps {
  params: Promise<{
    slug: string;
    locale?: string;
  }>;
}

export function generateStaticParams() {
  return blogPages.map((page) => ({
    slug: page.slug
  }));
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const page = getSeoPageBySlug(slug, "blog");
  const isEnglish = !locale || locale === "en";
  return page
    ? createSeoPageMetadata(isEnglish && slug === "skardu-weather-month-by-month" ? { ...page,
        metaTitle: "Skardu Weather Month by Month | Katpana Desert",
        metaDescription: "Explore Skardu and Katpana Desert weather by season, from winter snow to summer routes, with practical tips for changing travel conditions."
      } : isEnglish && slug === "best-time-to-visit-skardu" ? { ...page,
        metaTitle: "Best Time to Visit Skardu: Seasons and Weather | Katpana",
        metaDescription: "Compare Skardu seasons for lake trips, Deosai, autumn colours and winter snow, and plan for changing road and flight conditions."
      } : page)
    : {
        title: "Skardu Travel Blog",
        description: "Skardu and Gilgit-Baltistan travel blog."
      };
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug, locale } = await params;
  const page = getSeoPageBySlug(slug, "blog");

  if (!page) {
    notFound();
  }

  const guide = slug === "best-time-to-visit-skardu" && (!locale || locale === "en")
    ? { ...page,
      excerpt: "For lake and lower-valley trips, May to October is a common time to visit Skardu. For Deosai, the regional tourism department recommends June to September, but always check road and weather conditions.",
      faqs: [
        { question: "What is the best month to visit Skardu?", answer: "There is no single best month for every itinerary. May to October is a common window for lake and lower-valley trips; choose June to September for Deosai when access and weather permit, or autumn for changing colours." },
        { question: "What is the best weather for a Skardu trip?", answer: "The best weather depends on your activities. Milder months suit many lake and valley visits, while winter can bring snow and colder conditions; mountain weather, road access and flights can change." },
        ...page.faqs
      ],
      sections: page.sections.map((section, index) => index === 0 ? {
        heading: "Best time to visit Skardu: seasons and trade-offs",
        body: "The best month depends on your plans. May to October is a common window for lake and lower-valley trips. For Deosai, the Gilgit-Baltistan Tourism Department recommends June to September; access still depends on road and weather conditions. April can bring blossoms, autumn brings changing colours, and winter can bring snow. Check route conditions before travelling."
      } : index === 1 ? {
        ...section,
        body: "April and May bring milder spring weather. June to August is the summer trekking season, while autumn colours can appear in September and October. November to March is cold, with snow possible around Katpana, Kachura and higher valleys. Weather varies, so check forecasts before you travel."
      } : index === 2 ? {
        ...section,
        body: "Avoid tight plans in winter or when flight weather is unsettled. Keep buffer days, confirm heating and choose routes that suit the season. Check current road and weather conditions before travelling to Deosai or remote jeep tracks."
      } : section) }
    : slug === "skardu-weather-month-by-month" && (!locale || locale === "en")
    ? { ...page,
      excerpt: "Skardu has cold winters, warmer summers and cooler conditions on high mountain routes. Weather and road access vary, so check forecasts before visiting the lakes, Katpana Desert or Deosai.",
      faqs: [
        { question: "What is the weather like at Skardu's cold desert?", answer: "Katpana Desert can be windy and cold, especially around sunrise, sunset and in winter. Snow is possible in winter but is not guaranteed, so check the forecast and take warm layers." },
        ...page.faqs
      ] }
    : page;
  return <SEOGuidePage page={guide} />;
}
