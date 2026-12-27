import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Becomes /sitemap.xml: the list of pages for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, { url: `${SITE_URL}/privacy` }];
}
