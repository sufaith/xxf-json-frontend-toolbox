// Each line is a single reference. Never interpret pasted playlist directives.
export function createM3u(input: string) {
  const entries: string[] = [];
  for (const [index, raw] of input.split(/\r\n?|\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const error = new Error(`Line ${index + 1}: use a video filename from the same folder or a direct HTTPS URL without login details.`);
    if (/[\p{Cc}\u2028\u2029]/u.test(line) || line.includes("\\")) throw error;
    if (/^https:\/\//i.test(line)) {
      if (/\s/.test(line) || /^https:\/\/\//i.test(line)) throw error;
      let url: URL;
      try {
        url = new URL(line);
      } catch {
        throw error;
      }
      if (url.username || url.password || !url.hostname) throw error;
    } else if (/[:/#?]/.test(line) || !/^.+\.(mp4|webm|mov|mkv|avi|m4v|mpeg|mpg|ts)$/i.test(line)) {
      throw error;
    }
    entries.push(line);
  }
  if (!entries.length) throw new Error("Add at least one filename or HTTPS URL.");
  return { count: entries.length, text: ["#EXTM3U", ...entries, ""].join("\n") };
}
