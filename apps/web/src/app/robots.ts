import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** /robots.txt: every page may be indexed except the API, and where the sitemap is. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
