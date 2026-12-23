import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How XXF Tools handles converter input, shared spaces, chat media, server logs, advertising and cookies",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <div className="legal-page__inner shell">
        <span className="kicker">Last updated December 23, 2026</span>
        <h1>Privacy Policy</h1>
        <p>XXF Tools is designed to minimize the data required to use its browser utilities. This page distinguishes local converters from the few features that intentionally use a network or stored shared space.</p>

        <h2>Browser-local converter data</h2>
        <p>Text entered into converter editors and files selected for image, collage, audio or video conversion are processed by code running in your browser. That input is not intentionally transmitted to or stored on XXF servers. Avoid processing sensitive material on an untrusted or shared device.</p>
        <p>The redirect checker sends the public URL being tested to a restricted XXF endpoint so it can request the redirect chain. For URL to M3U8 conversion, the browser downloads the video directly from its source without cookies or a referrer. The source host receives the request and can log it. The M3U8 player connects from your browser to the stream host you enter. Those network tools cannot offer the same no-request behavior as a text converter.</p>
        <p>M3U8 to MP4 reads local playlists and TS files on this device. In URL mode your browser requests the playlist and media from the source without cookies or a referrer. The audio and video tools load FFmpeg from jsDelivr when exporting.</p>
        <p>Automatic subtitles and audio or video transcription download the recognition engine from jsDelivr and the Whisper Tiny model from Hugging Face. These services receive normal download requests, including your IP address. Your browser may cache the model files. The recording, captions and transcript stay on your device. Manual captions need no speech model.</p>

        <p>Codex Reset Tracker saves language preference, deadlines and optional remaining percentages in this browser until cleared. Pasted status lines are processed locally. The public forecast is fetched separately from codex-reset.com, which receives ordinary network information such as your IP address. No timer values or pasted text are included in that request.</p>

        <h2>Shared note spaces</h2>
        <p>Pages under <code>/n/</code> are an explicit exception to browser-local processing. Their text is transmitted to XXF storage and automatically saved so the same named space can be opened again. Anyone who knows or guesses the space link can access its content, so shared spaces must not contain passwords, access tokens, personal records, private source code or confidential business information.</p>

        <h2>Chat rooms and uploaded media</h2>
        <p>Pages under <code>/c/</code> store messages and generated device profiles in a database. Images and videos shared in a room are stored in the XXF Cloudflare R2 bucket and served from <code>r.xxf.app</code>. Anyone who knows or guesses a room link can view and post in that room. A random device identifier and room-owner key are kept in browser storage so clearing cookies alone does not replace the generated profile or owner access; clearing all site data can reset them. A room owner can permanently delete that room&apos;s messages and media and may copy a bearer link that grants the same access. Anyone with that owner link can clear the room.</p>

        <h2>Server logs and infrastructure</h2>
        <p>Infrastructure providers may process basic request information such as IP address, browser type, requested URL, response status and timestamps for security, reliability and aggregate traffic measurement. Converter editor contents are not part of ordinary page requests, except for the network and shared-space features described above.</p>

        <h2>Traffic analytics</h2>
        <p>XXF uses Baidu Analytics to measure site visits and page use. Your browser connects to Baidu and may send information such as your IP address, browser details, page URL and referrer; Baidu may use cookies or similar identifiers to recognize visits. This includes URLs of shared spaces, so do not put sensitive information in a space or room name.</p>

        <h2>Google advertising and cookies</h2>
        <p>XXF includes Google AdSense advertising code. When Google advertising services are active, a visitor&apos;s browser may send Google information such as the page URL and IP address, and Google or its partners may set or read advertising cookies. Third-party vendors, including Google, may use cookies to serve ads informed by a visitor&apos;s previous visits to this site or other sites. Google uses this information to deliver services, measure advertising, protect against fraud and, depending on the visitor&apos;s settings and consent, personalize ads.</p>
        <p>Google explains this processing in <a className="text-link" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">How Google uses information from sites or apps that use its services ↗</a>. Visitors can review or change ad personalization through <a className="text-link" href="https://adssettings.google.com/" target="_blank" rel="noreferrer">Google Ads Settings ↗</a>. Other advertising vendors may provide their own controls where their services are used.</p>

        <h2>Advertising scope</h2>
        <p>AdSense code is limited to the public tool directory, eligible text-oriented tool pages and individual technical guides. Shared notes, chat rooms, upload-heavy image and video workbenches, the stream player, the museum, the guide index, contact and policy pages, the sitemap and error pages do not include the AdSense loader. Advertising requests are separate from converter processing: a local conversion does not mean that the entire page makes no network requests.</p>
        <h2>Your choices</h2>
        <p>You can use the converters without creating an XXF account, clear browser site data, block cookies through browser settings and avoid shared spaces or network tools. Clearing site data resets the local chat identity. Blocking some requests may prevent advertising, stream playback or network-dependent features from working.</p>

        <h2>Questions and corrections</h2>
        <p>Use the <Link className="text-link" href="/contact/">contact and feedback page</Link> to report a privacy-documentation error or ask a question about the behavior described here.</p>
      </div>
    </main>
  );
}
