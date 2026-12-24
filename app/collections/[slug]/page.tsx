import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSenseScript } from "@/components/AdSenseScript";
import { collectionHubs, getCollectionHub } from "@/lib/collections";
import { guides } from "@/lib/guides";
import { tools } from "@/lib/tools";

const SITE_ORIGIN = ["https:", "", "xxf.app"].join("/");

export const dynamicParams = false;

export function generateStaticParams() {
  return collectionHubs.map((hub) => ({ slug: hub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hub = getCollectionHub(slug);
  if (!hub) return {};
  return {
    title: hub.seoTitle,
    description: hub.seoDescription,
    keywords: hub.keywords,
    alternates: { canonical: `/collections/${hub.slug}/` },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: `${SITE_ORIGIN}/collections/${hub.slug}/`,
      siteName: "XXF Tools",
      title: hub.seoTitle,
      description: hub.seoDescription,
      images: [{ url: "/og.jpg", width: 1536, height: 1024, alt: `${hub.name} on XXF Tools` }],
    },
    twitter: {
      card: "summary_large_image",
      title: hub.seoTitle,
      description: hub.seoDescription,
      images: ["/og.jpg"],
    },
  };
}

export default async function CollectionHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = getCollectionHub(slug);
  if (!hub) notFound();

  const hubTools = hub.toolSlugs
    .map((s) => tools.find((t) => t.slug === s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const hubGuides = hub.guideSlugs
    .map((s) => guides.find((g) => g.slug === s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const siblingHubs = collectionHubs.filter((other) => other.slug !== hub.slug);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_ORIGIN}/collections/${hub.slug}/#webpage`,
        url: `${SITE_ORIGIN}/collections/${hub.slug}/`,
        name: hub.seoTitle,
        description: hub.seoDescription,
        inLanguage: "en",
        dateModified: hub.updated,
        publishingPrinciples: `${SITE_ORIGIN}/editorial-policy/`,
        mainEntity: { "@id": `${SITE_ORIGIN}/collections/${hub.slug}/#list` },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_ORIGIN}/collections/${hub.slug}/#list`,
        name: `XXF ${hub.name}`,
        numberOfItems: hubTools.length,
        itemListElement: hubTools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          description: tool.description,
          url: `${SITE_ORIGIN}/tools/${tool.slug}/`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "XXF Tools", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: hub.name, item: `${SITE_ORIGIN}/collections/${hub.slug}/` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: hub.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <main className="home-tool-directory">
      <AdSenseScript />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="home-tool-directory__inner shell" aria-label={hub.name}>
        <nav className="breadcrumbs" aria-label="Breadcrumb" style={{ marginBottom: "12px" }}>
          <Link href="/">Home</Link>
          <span>/</span>
          <span>{hub.name}</span>
        </nav>

        <header className="home-directory-intro">
          <div>
            <span className="kicker">{hub.eyebrow}</span>
            <h1>{hub.headline}</h1>
          </div>
          <p>{hub.intro}</p>
          <dl aria-label={`${hub.name} summary`}>
            <div><dt>{hubTools.length}</dt><dd>local tools</dd></div>
            <div><dt>{hubGuides.length}</dt><dd>companion guides</dd></div>
            <div><dt>0</dt><dd>file uploads</dd></div>
          </dl>
        </header>

        <div className="tool-card-grid" style={{ marginTop: "20px" }}>
          {hubTools.map((tool) => (
            <Link key={tool.slug} href={`/tools/${tool.slug}/`} className="tool-card">
              <span className="tool-card__eyebrow">{tool.eyebrow}</span>
              <h2>{tool.name}</h2>
              <p>{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-value-section shell" aria-labelledby="hub-guides-title">
        <div className="section-heading">
          <div>
            <span className="kicker">Workflow guides</span>
            <h2 id="hub-guides-title">Practical guides for {hub.name.toLowerCase()}</h2>
          </div>
        </div>
        <div className="guide-grid">
          {hubGuides.map((guide, index) => (
            <Link className="guide-card" href={`/guides/${guide.slug}/`} key={guide.slug}>
              <span>{String(index + 1).padStart(2, "0")} · {guide.readTime}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <b>Read guide ↗</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-faq-section">
        <div className="shell faq-layout">
          <div>
            <span className="kicker">Common questions</span>
            <h2>About XXF {hub.name}</h2>
            <p>Every tool runs in your browser tab with documented format boundaries and reproducible examples.</p>
          </div>
          <div className="faq-list">
            {hub.faq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}<span>+</span></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="home-value-section shell" aria-labelledby="other-hubs-title">
        <div className="section-heading">
          <div>
            <span className="kicker">Explore other suites</span>
            <h2 id="other-hubs-title">More browser-local tool hubs</h2>
          </div>
        </div>
        <nav className="home-more-guides" aria-label="Other tool collections">
          <ul>
            {siblingHubs.map((other) => (
              <li key={other.slug}>
                <span>{other.toolSlugs.length} tools</span>
                <Link href={`/collections/${other.slug}/`}>{other.name} →</Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </main>
  );
}
