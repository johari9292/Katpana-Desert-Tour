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
    ? { ...page, sections: page.sections.map((section, index) => index === 0 ? {
        heading: "Best time to visit Skardu: seasons and trade-offs",
        body: "The best month depends on your plans. May to October is a common window for lake and lower-valley trips. For Deosai, the Gilgit-Baltistan Tourism Department recommends June to September; access still depends on road and weather conditions. April can bring blossoms, autumn brings changing colours, and winter can bring snow. Check route conditions before travelling."
      } : index === 1 ? {
        ...section,
        body: "April and May bring milder spring weather. June to August is the summer trekking season, while autumn colours can appear in September and October. November to March is cold, with snow possible around Katpana, Kachura and higher valleys. Weather varies, so check forecasts before you travel."
      } : index === 2 ? {
        ...section,
        body: "Avoid tight plans in winter or when flight weather is unsettled. Keep buffer days, confirm heating and choose routes that suit the season. Check current road and weather conditions before travelling to Deosai or remote jeep tracks."
      } : section) }
    : page;
  return <SEOGuidePage page={guide} />;
}
