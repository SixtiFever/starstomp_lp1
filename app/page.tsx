import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";
import { DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Tells search engines, in their own format, that this page is about a game. */
const gameDetails = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    {
      "@type": "VideoGame",
      name: SITE_NAME,
      url: SITE_URL,
      description: DESCRIPTION,
      image: `${SITE_URL}/opengraph-image.jpg`,
      genre: "Endless runner",
      gamePlatform: ["iOS", "Android"],
      character: { "@type": "Person", name: "Zippy" },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameDetails).replace(/</g, "\\u003c") }}
      />
      <LandingPage />
    </>
  );
}
