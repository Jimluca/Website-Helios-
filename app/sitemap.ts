import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/app-links";

// Openbare pagina's voor zoekmachines (/sitemap.xml).
const PAGES = ["/", "/studiekeuzetest", "/studieswiper", "/zoek-per-school", "/zoek-per-sector", "/voor-scholen", "/voor-professionals", "/helios-next", "/helios-coach", "/helios-connect", "/over-ons", "/prijzen", "/contact", "/privacy", "/cookies", "/voorwaarden"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, changeFrequency: "monthly", priority: path === "/" ? 1 : 0.8 }));
}
