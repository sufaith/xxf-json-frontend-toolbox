import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HlsSampleLinks } from "@/components/HlsSampleLinks";
import { AdSenseScript } from "@/components/AdSenseScript";
import { guideMap, guides } from "@/lib/guides";
import { toolMap } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return guides.map((guide) => ({ slug: guide.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideMap.get(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}/` },
    openGraph: { type: "article", url: `https://xxf.app/guides/${guide.slug}/`, title: guide.title, description: guide.description, publishedTime: guide.published, modifiedTime: guide.updated, images: ["/og.jpg"] },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description, images: ["/og.jpg"] },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = guideMap.get(slug);
  if (!guide) notFound();
  const relatedTools = guide.relatedTools.map((toolSlug) => toolMap.get(toolSlug)).filter((tool) => Boolean(tool));
  const relatedGuides = (guide.relatedGuides ?? []).map((slug) => guideMap.get(slug)).filter((item) => Boolean(item));
  const articleSchema = { "@context": "https://schema.org", "@type": "TechArticle", headline: guide.title, description: guide.description, datePublished: guide.published, dateModified: guide.updated, articleSection: guide.topic, citation: guide.references.map((reference) => reference.url), author: { "@type": "Person", "@id": "https://xxf.app/authors/sufaith/#person", name: "Sufaith", url: "https://xxf.app/authors/sufaith/", sameAs: ["https://github.com/sufaith"] }, publisher: { "@type": "Organization", name: "XXF Tools", url: "https://xxf.app/" }, publishingPrinciples: "https://xxf.app/editorial-policy/", mainEntityOfPage: `https://xxf.app/guides/${guide.slug}/` };
  const breadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "XXF Tools", item: "https://xxf.app/" }, { "@type": "ListItem", position: 2, name: "Guides", item: "https://xxf.app/guides/" }, { "@type": "ListItem", position: 3, name: guide.title, item: `https://xxf.app/guides/${guide.slug}/` }] };
  return (
    <main>
      <AdSenseScript />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <article className="article-shell">
        <header className="article-hero"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/guides/">Guides</Link><span>/</span><span>Article</span></nav><span className="article-topic">{guide.topic}</span><h1>{guide.title}</h1><p>{guide.description}</p><div className="article-meta"><span>{guide.readTime}</span><span>Updated {guide.updated}</span><Link href="/authors/sufaith/">By Sufaith</Link></div></header>
        <div className="article-body">
          {guide.summary && <aside className="article-summary" aria-label="Quick answer"><strong>Quick answer</strong><p>{guide.summary}</p></aside>}
          {guide.slug === "how-to-format-and-validate-json" && <nav className="article-workflow-links" aria-label="JSON tools">
            <Link href="/tools/json-validator/">Validate JSON now →</Link>
            <Link href="/tools/json-formatter/">Format a valid response →</Link>
          </nav>}
          {guide.slug === "url-to-m3u8" && <nav className="article-workflow-links" aria-label="Video URL tools">
            <Link href="/tools/video-to-m3u8/#url-to-m3u8">Open URL to M3U8 converter →</Link>
            <Link href="/tools/m3u8-player/">Test an existing playlist →</Link>
          </nav>}
          {guide.slug === "hls-test-streams" && <HlsSampleLinks />}
          <nav className="article-contents" aria-label="Article contents"><strong>In this guide</strong><ol>{guide.sections.map((section, index) => <li key={section.heading}><a href={`#section-${index + 1}`}>{section.heading}</a></li>)}{guide.troubleshooting && <li><a href="#troubleshooting">{guide.troubleshooting.heading}</a></li>}</ol></nav>
          {guide.sections.map((section) => <section id={`section-${guide.sections.indexOf(section) + 1}`} key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.codeBlocks?.map((block) => <figure className="article-code" key={block.label}><figcaption>{block.label}</figcaption><pre><code>{block.code}</code></pre></figure>)}{section.toolLinks && <nav className="article-workflow-links" aria-label={`${section.heading} tools`}>{section.toolLinks.map((link) => <Link key={link.slug} href={`/tools/${link.slug}/`}>{link.label} →</Link>)}</nav>}{section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}</section>)}
          {guide.troubleshooting && <section id="troubleshooting" className="article-troubleshooting" aria-labelledby="troubleshooting-title">
            <h2 id="troubleshooting-title">{guide.troubleshooting.heading}</h2>
            <p>Match the observed symptom, check the source and make one targeted change before trying again.</p>
            {guide.troubleshooting.cases.map((item) => <div className="article-troubleshooting__case" key={item.symptom}>
              <h3>{item.symptom}</h3>
              <p><strong>Check first:</strong> {item.check}</p>
              <p><strong>Next step:</strong> {item.action}</p>
              <Link href={`/tools/${item.tool}/`}>{item.label} →</Link>
            </div>)}
          </section>}
          <section className="article-references"><span className="kicker">Primary references</span><h2>Read the specification</h2><div>{guide.references.map((reference) => <a href={reference.url} target="_blank" rel="noreferrer" key={reference.url}><span>{reference.publisher}</span><strong>{reference.title}</strong><b>↗</b></a>)}</div></section>
          <div className="article-tool-cta"><div><h3>Put the guide into practice</h3><p>Open the related browser tools and test the workflow with a synthetic sample</p></div><div className="article-tool-links">{relatedTools.map((tool) => tool && <Link className="primary-button" href={`/tools/${tool.slug}/`} key={tool.slug}>{tool.name} <span>↗</span></Link>)}</div></div>
          <nav className="article-related-guides" aria-label="Related guides"><h2>Continue reading</h2>{relatedGuides.map((item) => item && <Link key={item.slug} href={`/guides/${item.slug}/`}><strong>{item.title}</strong><span>{item.description}</span></Link>)}<Link href={`/guides/#topic-${guide.topic.toLowerCase().replaceAll(" ", "-")}`}>All {guide.topic} guides →</Link></nav>
          <footer className="article-review-note">Implementation-checked by <Link href="/authors/sufaith/">Sufaith</Link> · <Link href="/editorial-policy/">Review standards</Link></footer>
        </div>
      </article>
    </main>
  );
}
