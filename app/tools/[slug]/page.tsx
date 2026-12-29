import { ImageBase64Workbench } from "@/components/ImageBase64Workbench";
import { LocalConverter } from "@/components/LocalConverter";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSenseScript } from "@/components/AdSenseScript";
import { CodexResetTracker } from "@/components/CodexResetTracker";
import { ImageCompressorWorkbench } from "@/components/ImageCompressorWorkbench";
import { JsonDiffWorkbench } from "@/components/JsonDiffWorkbench";
import { M3u8PlayerWorkbench } from "@/components/M3u8PlayerWorkbench";
import { PhotoCollageWorkbench } from "@/components/PhotoCollageWorkbench";
import { QrCodeDecoderWorkbench } from "@/components/QrCodeDecoderWorkbench";
import { QrCodeGeneratorWorkbench } from "@/components/QrCodeGeneratorWorkbench";
import { TextLinesWorkbench } from "@/components/TextLinesWorkbench";
import { RegexTesterWorkbench } from "@/components/RegexTesterWorkbench";
import { TextCounterWorkbench } from "@/components/TextCounterWorkbench";
import { RedirectCheckerWorkbench } from "@/components/RedirectCheckerWorkbench";
import { ToolWorkbench } from "@/components/ToolWorkbench";
import { UrlParserWorkbench } from "@/components/UrlParserWorkbench";
import { AdvancedImageWorkbench } from "@/components/AdvancedImageWorkbench";
import { ImageTransformWorkbench } from "@/components/ImageTransformWorkbench";
import { PdfWorkbench } from "@/components/PdfWorkbench";
import { imageToolModes, imageToolSpecs } from "@/lib/image-jobs";
import { advancedImageModes, advancedImageSpecs } from "@/lib/media-image-jobs";
import { pdfToolModes, pdfToolSpecs } from "@/lib/pdf-jobs";
import { transcriptModes } from "@/lib/transcript";
import { TranscriptWorkbench } from "@/components/TranscriptWorkbench";
import { SubtitleWorkbench } from "@/components/SubtitleWorkbench";
import { soundModes, soundSpecs } from "@/lib/audio-jobs";
import { ClipWorkbench } from "@/components/ClipWorkbench";
import { clipModes, clipSpecs } from "@/lib/clip-jobs";
import { VideoFileWorkbench } from "@/components/VideoFileWorkbench";
import { videoModes, settings } from "@/lib/video-jobs";
import { HlsExportWorkbench } from "@/components/HlsExportWorkbench";
import { VideoToM3u8Workbench } from "@/components/VideoToM3u8Workbench";
import { guideMap, type Guide } from "@/lib/guides";
import { toolEditorial } from "@/lib/tool-editorial";
import { toolResults } from "@/lib/tool-results";
import { toolVerification } from "@/lib/tool-verification";
import { toolExamples } from "@/lib/tool-examples";
import { collectionHubForTool } from "@/lib/collections";
import { getRelatedTools, toolMap, tools } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };

const mediaWorkbenchSlugs = new Set([...pdfToolModes, ...advancedImageModes, ...imageToolModes, "video-to-subtitles", ...transcriptModes, ...soundModes, ...clipModes, ...videoModes, "ts-to-mp4", "m3u8-to-mp4", "image-to-base64", "qr-code-decoder", "qr-code-generator", "image-compressor", "photo-collage-maker", "m3u8-player", "video-to-m3u8"]);

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolMap.get(slug);
  if (!tool) return {};
  return {
    title: tool.seoTitle ?? `Free Online ${tool.name}`,
    description: tool.seoDescription,
    keywords: tool.keywords,
    category: tool.category,
    alternates: { canonical: `/tools/${tool.slug}/` },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "XXF Tools",
      url: `https://xxf.app/tools/${tool.slug}/`,
      title: tool.seoTitle ?? `Free Online ${tool.name} — Private Browser Tool`,
      description: tool.seoDescription,
      images: [{ url: "/og.jpg", width: 1536, height: 1024, alt: `${tool.name} on XXF Tools` }],
    },
    twitter: { card: "summary_large_image", title: tool.seoTitle ?? `Free Online ${tool.name}`, description: tool.seoDescription, images: ["/og.jpg"] },
  };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = toolMap.get(slug);
  if (!tool) notFound();
  const editorial = toolEditorial[tool.slug];
  if (!editorial) notFound();
  const example = toolExamples[tool.slug];
  if (!example) notFound();
  const verification = toolVerification[tool.slug];
  if (!verification) notFound();
  const hub = collectionHubForTool(tool.slug);
  const related = getRelatedTools(tool);
  const relatedGuides = editorial.guideSlugs.map((guideSlug) => guideMap.get(guideSlug)).filter((guide): guide is Guide => Boolean(guide));
  const references = Array.from(new Map([...(editorial.references ?? []), ...relatedGuides.flatMap((guide) => guide.references)].map((reference) => [reference.url, reference])).values()).slice(0, 4);
  const isResetTracker = tool.kind === "codex-reset";
  const shouldLoadAds = !isResetTracker && !mediaWorkbenchSlugs.has(tool.slug);
  const isQrDecoder = tool.kind === "qr-code-decoder";
  const isQrGenerator = tool.kind === "qr-code-generator";
  const reviewedToday = ["jwt-decoder", "qr-code-decoder", "url-encoder-decoder", "html-entities", "json-validator", "csv-to-json", "url-parser", "sha256-hash", "uuid-generator", "base64-encoder-decoder", "json-to-typescript", "yaml-to-json", "json-to-yaml", "json-to-markdown-table", "json-to-json-schema"].includes(tool.slug);
  const reviewedDate = verification.reviewed ?? (reviewedToday ? "2026-12-13" : "2026-10-06");
  const reviewedLabel = new Date(`${reviewedDate}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  const isPhotoCollage = tool.slug === "photo-collage-maker";
  const isImageCompressor = tool.slug === "image-compressor";
  const isUrlParser = tool.kind === "url-parser";
  const isRedirectChecker = tool.kind === "redirect-checker";
  const isVideoPlayer = tool.kind === "m3u8-player";
  const isVideoConverter = tool.kind === "video-to-m3u8";
  const isExport = tool.kind === "m3u8-to-mp4" || tool.kind === "ts-to-mp4";
  const fileMode = videoModes.find(mode => mode === tool.slug);
  const clipMode = clipModes.find(m => m === tool.slug);
  const soundMode = soundModes.find(m => m === tool.slug);
  const pdfMode = pdfToolModes.find((m) => m === tool.slug);
  const advancedImageMode = advancedImageModes.find((m) => m === tool.slug);
  const imageTransformMode = imageToolModes.find((m) => m === tool.slug);
  const transcript = transcriptModes.find(m=>m===tool.slug);
  const subtitles = tool.slug === "video-to-subtitles";
  const isVideoTool = !!transcript || subtitles || !!soundMode || !!clipMode || !!fileMode || isExport || isVideoPlayer || isVideoConverter;
  const isImageTool = !!pdfMode || !!advancedImageMode || !!imageTransformMode || isPhotoCollage || isImageCompressor || isQrDecoder || isQrGenerator;
  const canonical = `https://xxf.app/tools/${tool.slug}/`;
  const organizationId = "https://xxf.app/#organization";
  const applicationId = `${canonical}#application`;
  const seoSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: tool.seoTitle ?? `Free Online ${tool.name}`,
        description: tool.seoDescription,
        inLanguage: "en",
        isPartOf: { "@id": "https://xxf.app/#website" },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
        mainEntity: { "@id": applicationId },
        author: { "@id": "https://xxf.app/authors/sufaith/#person" },
        reviewedBy: { "@id": organizationId },
        citation: references.map((reference) => reference.url),
        datePublished: tool.published ?? (isQrDecoder ? "2026-11-27" : "2026-08-02"),
        lastReviewed: reviewedDate,
        publishingPrinciples: "https://xxf.app/editorial-policy/",
        dateModified: tool.contentUpdated ?? reviewedDate,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "XXF Tools", item: "https://xxf.app/" },
          { "@type": "ListItem", position: 2, name: tool.name, item: canonical },
        ],
      },
      {
        "@type": "WebApplication",
        "@id": applicationId,
        name: tool.name,
        alternateName: tool.keywords[0],
        description: tool.seoDescription,
        applicationCategory: isImageTool || isVideoTool ? "MultimediaApplication" : "DeveloperApplication",
        applicationSubCategory: tool.category,
        operatingSystem: "Any operating system with a modern web browser",
        browserRequirements: "Requires JavaScript and a modern web browser",
        softwareVersion: "1.0",
        url: canonical,
        image: "https://xxf.app/og.jpg",
        inLanguage: "en",
        isAccessibleForFree: true,
        publisher: { "@id": organizationId },
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
        featureList: isResetTracker
          ? ["Community reset history and forecasts", "Local 5-hour and weekly countdowns", "Codex /status import", "Calendar reminders"]
          : tool.kind === "image-base64"
          ? ["Image to Base64", "Data URL and raw Base64", "Local image preview", "Download decoded image"]
          : tool.kind === "regex-tester"
          ? ["Local JavaScript regex testing", "Numbered and named capture groups", "UTF-16 match positions", "JSON report download", "Cancellable worker with deadline"]
          : isQrGenerator
          ? ["Local static QR generation", "PNG and SVG downloads", "PNG size and color controls", "Error correction selection", "Four-module quiet zone"]
          : isQrDecoder
          ? ["Local QR image decoding", "Drop and paste screenshots", "Copy decoded text", "Download text", "No automatic link navigation"]
          : isUrlParser
          ? ["URL component breakdown", "Query parameter inspection", "Nested URL expansion", "Copy parameter values"]
          : tool.slug === "base64-encoder-decoder"
          ? ["UTF-8 text encoding and decoding", "Standard Base64", "URL-safe Base64 without padding"]
          : tool.slug === "jwt-decoder"
          ? ["JWT header and payload decoding", "Unverified time claims", "Token lifetime", "Audience comparison"]
          : isRedirectChecker
          ? ["Redirect chain tracing", "HTTP to HTTPS checks", "Desktop and mobile user agents", "HTTP status inspection", "Expected URL comparison", "Copy redirect chain"]
            : pdfMode ? pdfToolSpecs[pdfMode].features
            : advancedImageMode ? advancedImageSpecs[advancedImageMode].features
            : imageTransformMode ? imageToolSpecs[imageTransformMode].features
            : transcript ? ["On-device speech recognition","Replay and edit sections","Text export with optional timestamps"]
            : subtitles ? ["Local speech recognition", "Manual caption editing", "SRT, WebVTT and TXT export"]
            : soundMode ? soundSpecs[soundMode].features
            : clipMode ? clipSpecs[clipMode].features
            : fileMode ? settings[fileMode].features
            : tool.kind === "ts-to-mp4"
              ? ["Numeric TS sorting", "Manual reordering", "Sequence gap warnings", "MP4 preview"]
            : isExport
              ? ["HLS variant selection", "Local TS merger", "MP4 stream copy and preview"]
            : isVideoConverter
              ? ["Local video to HLS conversion", "M3U8 playlist generation", "MPEG-TS segment output", "ZIP download", "Browser-local WebAssembly processing", "TS reference checks and duration summary"]
            : isVideoPlayer
              ? ["M3U8 and HLS playback", "Native Safari HLS support", "Adaptive bitrate playback", "Fullscreen video controls", "Fixed and adaptive HLS samples", "Quality selector for multilevel Hls.js streams", "Resolution and Hls.js playlist details"]
            : isPhotoCollage
              ? ["1–16 photo layouts", "Custom grid editor", "Local image positioning", "Text and shape annotations", "Watermarks", "JPG and PNG export"]
              : isImageCompressor
                ? ["Batch image compression", "Smart output selection", "Quality and resize controls", "ZIP download", "Local browser processing"]
                : ["Local browser processing", "Copy result", "Download output", tool.description],
      },
      {
        "@type": "Person",
        "@id": "https://xxf.app/authors/sufaith/#person",
        name: "Sufaith",
        url: "https://xxf.app/authors/sufaith/",
        sameAs: ["https://github.com/sufaith"],
      },
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "XXF Tools",
        url: "https://xxf.app/",
        logo: { "@type": "ImageObject", url: "https://xxf.app/icon-512.png", width: 512, height: 512 },
        sameAs: ["https://github.com/sufaith/xxf-json-frontend-toolbox"],
        publishingPrinciples: "https://xxf.app/editorial-policy/",
      },
    ],
  };
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to use ${tool.name}`,
    description: tool.description,
    step: editorial.steps.map((step, index) => ({ "@type": "HowToStep", position: index + 1, text: step })),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <main>
      {shouldLoadAds && <AdSenseScript />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seoSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <section className={isResetTracker ? undefined : (isQrDecoder || isQrGenerator) ? "utility-tool-page" : isImageTool ? (isPhotoCollage ? "photo-tool-page" : "image-compressor-page") : (isUrlParser || isRedirectChecker || tool.kind === "local-converter" || tool.kind === "image-base64") ? "utility-tool-page" : isVideoTool ? "video-tool-page" : "tool-page-workbench shell"}>
        {pdfMode ? <PdfWorkbench key={tool.slug} mode={pdfMode} name={tool.name} /> :
          advancedImageMode ? <AdvancedImageWorkbench key={tool.slug} mode={advancedImageMode} name={tool.name} /> :
          imageTransformMode ? <ImageTransformWorkbench key={tool.slug} mode={imageTransformMode} name={tool.name} /> :
          transcript ? <TranscriptWorkbench key={tool.slug} mode={transcript} name={tool.name} description={tool.description} action={tool.action}/> :
          subtitles ? <SubtitleWorkbench name={tool.name} description={tool.description}/> :
          soundMode || clipMode ? <ClipWorkbench key={tool.slug} mode={(soundMode ?? clipMode)!} name={tool.name} description={tool.description} action={tool.action} /> :
          fileMode ? <VideoFileWorkbench mode={fileMode} name={tool.name} description={tool.description} action={tool.action} /> :
          isExport ? <HlsExportWorkbench tsOnly={tool.kind === "ts-to-mp4"} /> : tool.kind === "image-base64" ? <ImageBase64Workbench /> : tool.kind === "local-converter" ? <LocalConverter tool={tool} /> : isResetTracker ? <CodexResetTracker /> : tool.kind === "regex-tester" ? <RegexTesterWorkbench /> : tool.kind === "text-counter" ? <TextCounterWorkbench /> : isQrGenerator ? <QrCodeGeneratorWorkbench /> : tool.kind === "text-lines" ? <TextLinesWorkbench /> : tool.kind === "json-diff" ? <JsonDiffWorkbench /> : isQrDecoder ? <QrCodeDecoderWorkbench /> : isPhotoCollage ? <PhotoCollageWorkbench /> : isImageCompressor ? <ImageCompressorWorkbench /> : isUrlParser ? <UrlParserWorkbench /> : isRedirectChecker ? <RedirectCheckerWorkbench /> : isVideoPlayer ? <M3u8PlayerWorkbench /> : isVideoConverter ? <VideoToM3u8Workbench /> : <ToolWorkbench initialSlug={tool.slug} />}
      </section>

      <section className="tool-editorial shell" aria-labelledby="tool-guide-title">
        <article className="tool-editorial__article prose">
          <nav className="tool-breadcrumbs" aria-label="Breadcrumb"><Link href="/">All tools</Link><span>/</span>{hub ? <Link href={`/collections/${hub.slug}/`}>{hub.name}</Link> : <span>{tool.category}</span>}<span>/</span><span>{tool.name}</span></nav>
          <span className="kicker">Practical guide</span>
          <h2 id="tool-guide-title">How to use {tool.name}</h2>
          {editorial.sections?.some((section) => section.id) && <nav className="tool-task-links" aria-label="Common tasks"><ul>{editorial.sections.filter((section) => section.id).map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.heading}</a></li>)}</ul></nav>}
          {editorial.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

          <h3>A reliable workflow</h3>
          <ol className="step-list">
            {editorial.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>

          <h3>Worked example</h3>
          <div className="worked-example">
            <span>Scenario</span>
            <p>{example.scenario}</p>
            {tool.sample && <div className="worked-example__input"><small>Included sample input</small><pre><code>{tool.sample}</code></pre></div>}
            {tool.comparisonSample && <div className="worked-example__input"><small>Included updated JSON</small><pre><code>{tool.comparisonSample}</code></pre></div>}
            {toolResults[tool.slug] && <div className="worked-example__input"><small>Expected output · default settings</small><pre><code>{toolResults[tool.slug]}</code></pre></div>}
            <span>What to notice</span>
            <p>{example.observation}</p>
          </div>

          <h3>When this tool helps</h3>
          <ul className="editorial-checklist">
            {editorial.useCases.map((useCase) => <li key={useCase}>{useCase}</li>)}
          </ul>

          <h3>Accuracy and safety notes</h3>
          <ul className="editorial-notes">
            {editorial.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>

          {editorial.sections?.map((section) => (
            <section key={section.heading} id={section.id} aria-label={section.heading}>
              <h3>{section.heading}</h3>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.codeBlocks?.map((block) => <figure className="tool-intent-example" key={block.label}><figcaption>{block.label}</figcaption><pre><code>{block.code}</code></pre></figure>)}
              {section.toolSlugs.length > 0 && <p>Continue with: {section.toolSlugs.map((slug, index) => {
                const linkedTool = toolMap.get(slug);
                return linkedTool ? <span key={slug}>{index > 0 && " · "}<Link href={`/tools/${slug}/`}>{linkedTool.name}</Link></span> : null;
              })}</p>}
            </section>
          ))}
          {tool.contentUpdated && <p>Content updated <time dateTime={tool.contentUpdated}>{tool.contentUpdated}</time></p>}

          <h3>Frequently asked questions</h3>
          <div className="faq-list faq-list--light">
            {tool.faq.map((item) => <details key={item.question}><summary>{item.question}<span>+</span></summary><p>{item.answer}</p></details>)}
          </div>
          <footer className="editorial-byline"><span>{`Reviewed ${reviewedLabel}`}</span><p>Written and implementation-checked by <Link href="/authors/sufaith/">Sufaith</Link></p><Link href="/editorial-policy/">How XXF reviews tool guidance →</Link></footer>
        </article>

        <aside className="tool-editorial__aside" aria-label="Related resources">
          <div className="sidebar-card">
            <span>{tool.category} toolkit</span>
            <h3>Continue the workflow</h3>
            <p>Move to a related tool without sending your working data to XXF</p>
            {related.map((item) => <Link href={`/tools/${item.slug}/`} key={item.slug}><span>{item.name}</span><b>↗</b></Link>)}
          </div>
          <div className="verification-card">
            <div className="verification-card__head"><span>Verification record</span><b>{verification.level}</b></div>
            <dl>
              <div><dt>Method</dt><dd>{verification.method}</dd></div>
              <div><dt>Invariant</dt><dd>{verification.invariant}</dd></div>
              <div><dt>Known boundary</dt><dd>{verification.boundary}</dd></div>
            </dl>
            <footer><span>{`Checked ${reviewedDate}`}</span><Link href="/editorial-policy/">Methodology ↗</Link></footer>
          </div>
          {references.length > 0 && <div className="tool-reference-card"><span className="kicker">Standards and sources</span>{references.map((reference) => <a href={reference.url} target="_blank" rel="noreferrer" key={reference.url}><small>{reference.publisher}</small><strong>{reference.title}</strong></a>)}</div>}
          {relatedGuides.length > 0 && <div className="editorial-guides"><span className="kicker">Related reading</span>{relatedGuides.map((guide) => <Link href={`/guides/${guide.slug}/`} key={guide.slug}><strong>{guide.title}</strong><small>{guide.readTime}</small></Link>)}</div>}
        </aside>
      </section>

      <section className="related-section">
        <div className="shell">
          <span className="kicker">Related tools</span>
          <div className="related-grid">
            {related.map((item) => <Link className="related-card" href={`/tools/${item.slug}/`} key={item.slug}><span>{item.category}</span><h3>{item.name}</h3><p>{item.description}</p><b>Open tool ↗</b></Link>)}
          </div>
        </div>
      </section>
    </main>
  );
}
