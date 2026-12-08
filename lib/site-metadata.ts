import type { Metadata } from "next";
import { BRAND_NAME, SITE_URL } from "@/constants/brand";
import { createMetadata } from "@/lib/seo";

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...createMetadata({
    title: "Skardu Tours & Katpana Desert | Katpana Desert Tour",
    description:
      "Plan a private Skardu tour with local guidance. Explore Katpana Desert, Kachura lakes, Hunza and Karakoram routes, with an itinerary tailored to your trip.",
    path: "/",
    imageAlt: "Katpana Desert Tour Skardu cold desert and Karakoram travel Pakistan"
  }),
  applicationName: BRAND_NAME,
  authors: [{ name: BRAND_NAME }],
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  category: "Travel",
  formatDetection: {
    telephone: true,
    address: false,
    email: false
  },
  manifest: "/manifest.webmanifest"
};

