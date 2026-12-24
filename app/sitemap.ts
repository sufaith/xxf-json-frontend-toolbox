import type { MetadataRoute } from "next";
import { collectionHubs } from "@/lib/collections";
import { guides } from "@/lib/guides";
import { tools } from "@/lib/tools";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-10-06T00:00:00.000Z");
  return [
    { url: "https://xxf.app/", lastModified: new Date("2026-12-23T00:00:00.000Z"), changeFrequency: "weekly", priority: 1 },
    { url: "https://xxf.app/guides/", lastModified: new Date("2026-12-23T00:00:00.000Z"), changeFrequency: "weekly", priority: 0.8 },
    ...collectionHubs.map((hub) => ({ url: `${["https:", "", "xxf.app"].join("/")}/collections/${hub.slug}/`, lastModified: new Date(`${hub.updated}T00:00:00.000Z`), changeFrequency: "weekly" as const, priority: 0.9 })),
    ...tools.map((tool) => ({ url: `https://xxf.app/tools/${tool.slug}/`, lastModified: new Date(`${tool.contentUpdated ?? (tool.slug === "qr-code-decoder" ? "2026-11-27" : "2026-10-06")}T00:00:00.000Z`), changeFrequency: "monthly" as const, priority: 0.85 })),
    ...guides.map((guide) => ({ url: `https://xxf.app/guides/${guide.slug}/`, lastModified: new Date(`${guide.updated}T00:00:00.000Z`), changeFrequency: "monthly" as const, priority: 0.72 })),
    { url: "https://xxf.app/site-map/", lastModified: new Date("2026-12-23T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.5 },
    { url: "https://xxf.app/editorial-policy/", lastModified, changeFrequency: "monthly", priority: 0.55 },
    { url: "https://xxf.app/authors/sufaith/", lastModified, changeFrequency: "monthly", priority: 0.55 },
    { url: "https://xxf.app/updates/", lastModified: new Date("2026-12-23T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.62 },
    ...["about", "contact", "privacy", "terms"].map((page) => ({ url: `https://xxf.app/${page}/`, lastModified: page === "privacy" ? new Date("2026-12-23T00:00:00Z") : lastModified, changeFrequency: "yearly" as const, priority: 0.35 })),
  ];
}
