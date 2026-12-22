import assert from 'node:assert/strict';
import test from 'node:test';
import { runTool } from '../lib/transformers.ts';
import { tools } from '../lib/tools.ts';
import { toolResults } from '../lib/tool-results.ts';
import { toolVerification } from '../lib/tool-verification.ts';
import { guideWorkflows } from '../lib/guide-workflows.ts';

const blocks = (slug) => guideWorkflows[slug].flatMap(section => section.codeBlocks ?? []);

test('published default sample outputs are reproducible', async () => {
  assert.equal(Object.keys(toolResults).length, 27);
  for (const [slug, expected] of Object.entries(toolResults)) {
    const tool = tools.find(tool => tool.slug === slug);
    assert.equal(await runTool(slug, tool.sample), expected, slug);
  }
});

test('every public tool has a distinct verification record', () => {
  assert.equal(Object.keys(toolVerification).length, tools.length);
  const methods = new Set();
  for (const tool of tools) {
    const record = toolVerification[tool.slug];
    assert.ok(record, tool.slug);
    assert.match(record.level, /^(Automated|Manual|Network)$/);
    assert.ok(record.method.length >= 80, `${tool.slug} method is substantial`);
    assert.ok(record.invariant.length >= 50, `${tool.slug} invariant is substantial`);
    assert.ok(record.boundary.length >= 50, `${tool.slug} boundary is substantial`);
    methods.add(record.method);
  }
  assert.equal(methods.size, tools.length);
});

test('guide fixtures match the named conversion and settings', async () => {
  for (const [guide, tool, options] of [
    ['how-to-format-and-validate-json', 'json-formatter', {}],
    ['json-to-typescript-workflow', 'json-to-typescript', {}],
    ['json-vs-yaml-for-configuration', 'yaml-to-json', {}],
    ['convert-json-and-csv-safely', 'csv-to-json', {}],
    ['debug-jwt-tokens-safely', 'jwt-decoder', {}],
    ['map-json-and-xml-without-losing-meaning', 'xml-to-json', {}],
    ['sha256-hashes-and-random-uuids', 'sha256-hash', {}],
    ['format-and-minify-css-safely', 'css-formatter-minifier', { direction: 1 }],
  ]) {
    const [input, output] = blocks(guide);
    assert.equal(await runTool(tool, input.code, options), output.code, guide);
  }
  const [source, , invalid] = blocks('how-to-format-and-validate-json');
  assert.match(await runTool('json-validator', source.code), /Valid JSON/);
  await assert.rejects(runTool('json-validator', invalid.code));
  for (const [tool, index] of [['url-encoder-decoder',0],['base64-encoder-decoder',1],['html-entities',2]]) {
    const [input, expected] = blocks('frontend-encoding-cheat-sheet')[index].code.split('\n');
    assert.equal(await runTool(tool, input), expected);
  }
  const [inputs, output] = blocks('unix-timestamps-without-timezone-bugs');
  for (const input of inputs.code.split('\n')) {
    const result = (await runTool('unix-timestamp-converter',input)).split('\n').filter(line => !line.startsWith('Local:')).join('\n');
    assert.equal(result, output.code);
  }
});

test('documented limitations remain accurate for current converters', async () => {
  const csvExample = guideWorkflows['convert-json-and-csv-safely'][1].codeBlocks;
  assert.equal(await runTool('json-to-csv', csvExample[0].code), csvExample[1].code);
  assert.equal(await runTool('json-to-csv', '[{"a":"x,y"},{"b":{"nested":true}}]'), 'a,b\r\n"x,y",\r\n,"{""nested"":true}"');
  const counterexample = blocks('format-and-minify-css-safely')[2].code;
  assert.match(await runTool('css-formatter-minifier',counterexample,{direction:1}), /content:"a>b"/);
  const uuid = await runTool('uuid-generator','2');
  assert.equal(uuid.split('\n').length, 2);
  for(const value of uuid.split('\n')) assert.match(value,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('URL task examples reproduce percent encoding and decoding boundaries', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const sections = toolEditorial['url-encoder-decoder'].sections;
  for (const [id, direction] of [['encode-url-value', 0], ['decode-percent-encoding', 1]]) {
    const [input, expected] = sections.find(section => section.id === id).codeBlocks;
    assert.equal(await runTool('url-encoder-decoder', input.code, { direction }), expected.code);
  }
  assert.equal(await runTool('url-encoder-decoder', 'a+b%2Bc', { direction: 1 }), 'a+b+c');
  assert.equal(await runTool('url-encoder-decoder', '%2520', { direction: 1 }), '%20');
  await assert.rejects(runTool('url-encoder-decoder', '%E0%A4%A', { direction: 1 }), URIError);
});

test('CSV export and HTML escaping examples preserve documented text values', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['csv-to-json'].sections.filter(section => section.codeBlocks)) {
    const [input, expected] = section.codeBlocks;
    assert.equal(await runTool('csv-to-json', input.code), expected.code, section.id);
  }
  const [input, expected] = toolEditorial['html-entities'].sections.find(section => section.id === 'encode-html-text').codeBlocks;
  assert.equal(await runTool('html-entities', input.code), expected.code);
  await assert.rejects(runTool('csv-to-json', 'a,b\n1,2,3'), /fields/i);
});

test('JSON validator examples distinguish syntax errors from valid value types', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const sections = toolEditorial['json-validator'].sections;
  const [invalid, corrected] = sections.find(section => section.id === 'fix-json-syntax').codeBlocks;
  await assert.rejects(runTool('json-validator', invalid.code));
  assert.match(await runTool('json-validator', corrected.code), /Valid JSON/);
  const [input, expected] = sections.find(section => section.id === 'validate-json-arrays').codeBlocks;
  assert.equal(await runTool('json-validator', input.code), expected.code);
  assert.match(await runTool('json-validator', '{"age":"twenty"}'), /Valid JSON/);
  for (const invalid of ['{"a":1}{"a":2}', "{'a':1}", '{"a":/* comment */1}']) {
    await assert.rejects(runTool('json-validator', invalid));
  }
});

test('URL parser worked examples preserve repeated keys and nested parameters', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const sections = toolEditorial['url-parser'].sections;
  const [input, expected] = sections[0].codeBlocks;
  const url = new URL(input.code);
  assert.deepEqual({Protocol:url.protocol,Origin:url.origin,Host:url.host,Path:url.pathname,Hash:url.hash,query:Array.from(url.searchParams)}, JSON.parse(expected.code));
  const [queryInput, queryExpected] = sections[1].codeBlocks;
  assert.deepEqual(Array.from(new URL(queryInput.code).searchParams), JSON.parse(queryExpected.code));
  const [nestedInput, nestedExpected] = sections[2].codeBlocks;
  assert.equal(new URL(nestedInput.code).searchParams.get('next'), nestedExpected.code);
});

test('SHA-256 examples distinguish empty text, whitespace and exact line endings', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const { createHash } = await import('node:crypto');
  const sections = toolEditorial['sha256-hash'].sections;
  const [input, expected] = sections[0].codeBlocks;
  assert.equal(await runTool('sha256-hash', input.code), expected.code);
  const [empty, newline] = sections[1].codeBlocks;
  assert.equal(await runTool('sha256-hash', ''), empty.code);
  assert.equal(await runTool('sha256-hash', 'abc\n'), newline.code);
  for (const text of [' ', '\n', 'abc\r\n', '中文 🚀']) {
    assert.equal(await runTool('sha256-hash',text), createHash('sha256').update(text,'utf8').digest('hex'));
  }
});

test('UUID batches enforce whole-number limits and regenerate valid v4 identifiers', async () => {
  const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  for (const count of [1, 3, 100]) {
    const batch = (await runTool('uuid-generator', String(count))).split('\n');
    assert.equal(batch.length, count);
    for (const uuid of batch) assert.match(uuid, pattern);
    assert.equal(new Set(batch).size, count);
  }
  assert.notEqual(await runTool('uuid-generator','3'), await runTool('uuid-generator','3'));
  for (const count of ['', '0', '-1', '101', '2.5', '3abc', 'NaN']) {
    await assert.rejects(runTool('uuid-generator', count), /whole-number UUID count from 1 to 100/);
  }
});

test('Base64 Unicode example round-trips and rejects malformed or non-UTF-8 input', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const [input, expected] = toolEditorial['base64-encoder-decoder'].sections.find(section => section.id === 'encode-utf8-base64').codeBlocks;
  assert.equal(await runTool('base64-encoder-decoder', input.code), expected.code);
  assert.equal(await runTool('base64-encoder-decoder', expected.code, {direction:1}), input.code);
  assert.equal(await runTool('base64-encoder-decoder', '5L2g5aW9\nIPCfmoA=', {direction:1}), input.code);
  for (const value of ['%%%', '/w==']) await assert.rejects(runTool('base64-encoder-decoder',value,{direction:1}));
});

test('TypeScript worked example includes nested interfaces and sample-only boundaries', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const [input, expected] = toolEditorial['json-to-typescript'].sections[0].codeBlocks;
  assert.equal(await runTool('json-to-typescript',input.code), expected.code);
  assert.match(await runTool('json-to-typescript','[1,"two",null]'), /Root = \(number \| string \| null\)\[\]/);
  await assert.rejects(runTool('json-to-typescript','{"ready":true,}'));
});

test('YAML examples preserve strings, resolve aliases and reject lossy number conversion', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['yaml-to-json'].sections.filter(section=>section.codeBlocks)) {
    for (let i=0;i<section.codeBlocks.length;i+=2) {
      const [input, expected] = section.codeBlocks.slice(i,i+2);
      assert.equal(await runTool('yaml-to-json',input.code), expected.code, section.id);
    }
  }
  for (const yaml of ['value: .inf','value: -.inf','nested: [.nan]']) {
    await assert.rejects(runTool('yaml-to-json',yaml), /JSON cannot represent NaN or Infinity/);
  }
  assert.equal(await runTool('yaml-to-json','value: ".inf"'), '{\n  "value": ".inf"\n}');
  assert.equal(await runTool('yaml-to-json','null'), 'null');
  await assert.rejects(runTool('yaml-to-json','# comments only'));
  await assert.rejects(runTool('yaml-to-json','key: 1\nkey: 2'), /duplicat/i);
  await assert.rejects(runTool('yaml-to-json','a: 1\n---\nb: 2'), /single document/i);
});

test('JSON to YAML examples preserve scalar types and literal dotted keys', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['json-to-yaml'].sections.filter(section => section.codeBlocks)) {
    const [input, expected] = section.codeBlocks;
    assert.equal(await runTool('json-to-yaml', input.code), expected.code, section.id);
    assert.deepEqual(JSON.parse(await runTool('yaml-to-json',expected.code)),JSON.parse(input.code));
  }
  await assert.rejects(runTool('json-to-yaml','server.port=8080'));
});

test('Markdown examples preserve columns and escape header pipes and every newline form', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['json-to-markdown-table'].sections.filter(section=>section.codeBlocks)) {
    const [input, expected] = section.codeBlocks;
    assert.equal(await runTool('json-to-markdown-table',input.code),expected.code,section.id);
  }
  const input = JSON.stringify([{'A\rB':'one\rtwo','C\r\nD':'three\r\nfour'}]);
  assert.equal(await runTool('json-to-markdown-table',input),'| A<br>B | C<br>D |\n| --- | --- |\n| one<br>two | three<br>four |');
  for (const input of ['[]','[{}]']) await assert.rejects(runTool('json-to-markdown-table',input), /define table columns/);
  await assert.rejects(runTool('json-to-markdown-table','{"name":"Ada"}'), /array of JSON objects/);
});

test('JSON Schema examples expose required keys, closed objects and array inference limits', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const sections = toolEditorial['json-to-json-schema'].sections;
  const [input, expected] = sections[0].codeBlocks;
  assert.equal(await runTool('json-to-json-schema', input.code),expected.code);
  const [arrayInput, fragments] = sections[2].codeBlocks;
  const generated = JSON.parse(await runTool('json-to-json-schema',arrayInput.code));
  assert.deepEqual(generated.properties,JSON.parse(fragments.code));
  assert.deepEqual(generated.required,['values','empty','missing']);
  assert.equal(generated.additionalProperties,false);
  await assert.rejects(runTool('json-to-json-schema','{"id":1,}'));
});

test('XML task examples produce one document root and reject incompatible keys', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  const { XMLParser, XMLValidator } = await import('fast-xml-parser');
  for (const section of toolEditorial['json-to-xml'].sections.filter(section=>section.codeBlocks)) {
    const [input, expected] = section.codeBlocks;
    const result=await runTool('json-to-xml',input.code);
    assert.equal(result,expected.code,section.id);
    assert.equal(XMLValidator.validate(result),true);
  }
  const parser=new XMLParser();
  assert.deepEqual(parser.parse(await runTool('json-to-xml','{"id":1,"name":"Ada"}')), {root:{id:1,name:'Ada'}});
  assert.deepEqual(parser.parse(await runTool('json-to-xml','{"item":[1,2]}')), {root:{item:[1,2]}});
  for (const input of ['{}','[]','{"root":[]}','true','null','"text"']) assert.equal(XMLValidator.validate(await runTool('json-to-xml',input)),true,input);
  for (const input of ['{"bad key":1}','{"123":1}','{"root":{"bad key":1}}']) await assert.rejects(runTool('json-to-xml',input), /Cannot build an XML document/);
});

test('JSON sorting examples preserve array order and disclose integer-key serialization', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['json-key-sorter'].sections) {
    const [input, expected]=section.codeBlocks;
    assert.equal(await runTool('json-key-sorter',input.code),expected.code,section.id);
    assert.deepEqual(JSON.parse(expected.code),JSON.parse(input.code));
  }
  await assert.rejects(runTool('json-key-sorter','{"a":1,}'));
});

test('CSV export examples retain later-row fields and quote nested or multiline cells', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['json-to-csv'].sections.filter(section=>section.codeBlocks)) {
    const [input,expected]=section.codeBlocks;
    assert.equal(await runTool('json-to-csv',input.code),expected.code,section.id);
  }
  await assert.rejects(runTool('json-to-csv','{"items":[{"id":1}]}'), /array of JSON objects/);
});

test('JSON minifier task examples keep string spaces and repeated array positions', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const section of toolEditorial['json-minifier'].sections.filter(section=>section.codeBlocks)) {
    const [input,expected]=section.codeBlocks;
    assert.equal(await runTool('json-minifier',input.code),expected.code,section.id);
    assert.deepEqual(JSON.parse(expected.code),JSON.parse(input.code));
    assert.ok(Buffer.byteLength(expected.code,'utf8')<Buffer.byteLength(input.code,'utf8'));
  }
  await assert.rejects(runTool('json-minifier','{"ready":true,}'));
});
