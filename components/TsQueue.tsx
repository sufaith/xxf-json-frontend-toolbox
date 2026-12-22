import { segmentGap } from "@/lib/hls-export";

type Props = {
  files: File[];
  busy: boolean;
  change: (files: File[]) => void;
};

export function TsQueue({files, busy, change}: Props) {
  function move(index: number, step: number) {
    const next = files.slice();
    const [file] = next.splice(index, 1);
    next.splice(index + step, 0, file);
    change(next);
  }

  const gap = segmentGap(files);
  return <section className="ts-queue" aria-label="TS file order">
    <h2>File order · {(files.reduce((n, f) => n + f.size, 0) / 1048576).toFixed(2)} MiB</h2>
    <p>Move files into playback order. Choosing more files replaces this list.</p>
    {gap && <p role="alert">{gap} Check for missing or misplaced files before export.</p>}
    <ol>{files.map((file,index) =>
      <li key={file.name}>
        <span>{index + 1}. {file.name}</span>
        <button className="ghost-button" aria-label={"Move up " + file.name} disabled={busy || !index} onClick={() => move(index, -1)}>↑</button>
        <button className="ghost-button" aria-label={"Move down " + file.name} disabled={busy || index === files.length - 1} onClick={() => move(index, 1)}>↓</button>
        <button className="ghost-button" aria-label={"Remove " + file.name} disabled={busy} onClick={() => change(files.filter(f => f !== file))}>Remove</button>
      </li>
    )}</ol>
  </section>;
}
