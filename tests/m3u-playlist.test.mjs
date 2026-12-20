import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createM3u } from '../lib/m3u-playlist.ts';

test('M3U keeps ordered local names, repeated videos and complete HTTPS links', () => {
  const entries = ['Intro.mp4', '第 1 课.mp4', 'Intro.mp4', 'https://example.org/a%20b.mp4?start=3&end=8'];
  assert.deepEqual(createM3u('\r\n' + entries.join('\r\n')), {
    count: 4, text: '#EXTM3U\n' + entries.join('\n') + '\n',
  });
});

test('M3U rejects directives, paths, invalid schemes, control characters and userinfo', () => {
  for (const value of ['#EXTM3U', '#a.mp4', '../file.mp4', 'C:\\test.mp4', 'ftp://example.org/video', 'https://user:pass@example.org', 'a\u2028x.mp4', 'https://', 'https:///bad', 'a.js']) {
    assert.throws(() => createM3u('intro.mp4\n' + value), /Line 2/);
  }
  assert.throws(() => createM3u('   '), /at least one/);
});

test('encoder and playlist controls are discoverable in static HTML', async () => {
  const html = await readFile(new URL('../out/tools/video-to-m3u8/index.html', import.meta.url), 'utf8');
  for (const label of ['M3U8 encoder settings','CRF 18','CRF 23','CRF 28','href="#m3u-playlist"', 'id="m3u-playlist"', 'Download M3U']) assert.ok(html.includes(label), label);
});

test('site search finds the converter using both playlist formats', async () => {
  const { tools } = await import('../lib/tools.ts');
  const { searchTools } = await import('../lib/tool-search.ts');
  for (const phrase of ['m3u8 encoder', 'video to m3u converter', 'M3U播放列表']) {
    assert.ok(searchTools(tools, phrase).some(tool => tool.slug === 'video-to-m3u8'));
  }
  assert.ok(searchTools(tools, 'jwt decode online').some(tool => tool.slug === 'jwt-decoder'));
});
