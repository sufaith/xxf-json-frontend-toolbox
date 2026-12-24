import type { Metadata } from "next";
import Link from "next/link";
import { collectionHubs } from "@/lib/collections";
import { guides } from "@/lib/guides";
import { categories, tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Sitemap — All XXF Tools and Guides",
  description: "Browse every XXF JSON, data, frontend, encoding, image and video tool, plus technical guides and site policies.",
  alternates: { canonical: "/site-map/" },
};

export default function SiteMapPage() {
  return (
    <main className="legal-page site-map-page">
      <div className="site-map-page__inner">
        <div className="site-map-page__intro">
          <span className="kicker">Sitemap</span>
          <h1>Everything on XXF.</h1>
          <p>Open any tool directly. Most conversions run on your device; network-dependent tools state exactly which URL or stream host receives a request.</p>
        </div>
        <div className="site-map-page__groups">
          <section className="site-map-page__group">
            <h2>Tool hubs</h2>
            <nav aria-label="Tool hubs">
              {collectionHubs.map((hub) => <Link href={`/collections/${hub.slug}/`} key={hub.slug}>{hub.name} ({hub.toolSlugs.length})</Link>)}
            </nav>
          </section>
          {categories.map((category) => (
            <section className="site-map-page__group" key={category}>
              <h2>{category} tools</h2>
              <nav aria-label={`${category} tools`}>
                {tools.filter((tool) => tool.category === category).map((tool) => <Link href={`/tools/${tool.slug}/`} key={tool.slug}>{tool.name}</Link>)}
              </nav>
            </section>
          ))}
          <section className="site-map-page__group">
            <h2>Guides</h2>
            <nav aria-label="Technical guides">
              <Link href="/guides/">All technical guides</Link>
              {guides.map((guide) => <Link href={`/guides/${guide.slug}/`} key={guide.slug}>{guide.title}</Link>)}
            </nav>
          </section>
          <section className="site-map-page__group">
            <h2>Site information</h2>
            <nav aria-label="Site information">
              <Link href="/">Home</Link>
              <Link href="/about/">About</Link>
              <Link href="/authors/sufaith/">Maintainer</Link>
              <Link href="/updates/">Updates</Link>
              <Link href="/editorial-policy/">Editorial Standards</Link>
              <Link href="/guides/">Guides</Link>
              <Link href="/contact/">Contact</Link>
              <Link href="/privacy/">Privacy Policy</Link>
              <Link href="/terms/">Terms</Link>
              <a href="/sitemap.xml">XML Sitemap</a>
            </nav>
          </section>
        </div>
      </div>
    </main>
  );
}
