import assert from 'node:assert/strict';
import test from 'node:test';
import { PNG } from 'pngjs';
import { generateQr, qrGeneratorOptions, qrGeneratorSample, defaultQrSettings } from '../lib/qr-generator.ts';
import { decodeQrPixels } from '../lib/qr-code.ts';
import { cleanTextLines, defaultLineOptions, textLinesSample } from '../lib/text-lines.ts';
import { practicalEditorial, practicalGuides } from '../lib/practical-tools-content.ts';
import { searchTools } from '../lib/tool-search.ts';
import { tools } from '../lib/tools.ts';

test('generated PNG fixtures decode to exact URL, Unicode and multiline text', async () => {
  for (const [text,level,size] of [[qrGeneratorSample,'M',512],['Hello XXF\n你好 🚀','H',1024],['<script>alert("test")</script>','L',256],['a + b & c','Q',512]]) {
    const result=await generateQr(text,{...defaultQrSettings,level,size});
    const image=PNG.sync.read(Buffer.from(result.png.split(',')[1],'base64'));
    assert.equal(image.width,size); assert.equal(image.height,size);
    assert.equal((await decodeQrPixels(new Uint8ClampedArray(image.data),image.width,image.height))?.text,text);
    assert.equal(result.bytes,Buffer.byteLength(text,'utf8'));
    assert.match(result.svg,/<svg/); assert.match(result.svg,/viewBox=/);
    for (const [x,y] of [[0,0],[size-1,0],[0,size-1],[size-1,size-1]]) {
      const offset=(y*size+x)*4;
      assert.deepEqual([...image.data.subarray(offset,offset+4)],[255,255,255,255]);
    }
  }
});

test('QR export settings enforce size, quiet zone, text bounds and valid dark-on-light colors', async () => {
  assert.equal(qrGeneratorOptions('a').margin,4);
  assert.throws(()=>qrGeneratorOptions(''),/Add a URL/);
  assert.throws(()=>qrGeneratorOptions('你'.repeat(334)),/1,000 UTF-8/);
  assert.throws(()=>qrGeneratorOptions('ok',{...defaultQrSettings,size:300}),/PNG size/);
  assert.throws(()=>qrGeneratorOptions('ok',{...defaultQrSettings,level:'X'}),/correction/);
  assert.throws(()=>qrGeneratorOptions('ok',{...defaultQrSettings,dark:'url(test)'}),/HEX colors/);
  assert.throws(()=>qrGeneratorOptions('ok',{...defaultQrSettings,dark:'#eeeeee'}),/contrast/);
  assert.throws(()=>qrGeneratorOptions('ok',{...defaultQrSettings,dark:'#ffffff',light:'#111111'}),/contrast/);
  const dense=await generateQr('x'.repeat(1000),{...defaultQrSettings,level:'H',size:1024});
  assert.match(dense.png,/^data:image\/png;base64,/);
});

test('text cleanup default sample preserves first spelling and accounts for every removed line', () => {
  assert.deepEqual(cleanTextLines(textLinesSample),{text:'apple\nbanana\nBanana\ncherry',inputLines:6,outputLines:4,duplicatesRemoved:1,blankRemoved:1});
  assert.deepEqual(cleanTextLines(textLinesSample,{...defaultLineOptions,ignoreCase:true}),{text:'apple\nbanana\ncherry',inputLines:6,outputLines:3,duplicatesRemoved:2,blankRemoved:1});
  assert.equal(cleanTextLines('  a\na',{...defaultLineOptions,trim:false}).text,'  a\na');
  assert.equal(cleanTextLines('a\na',{...defaultLineOptions,deduplicate:false}).text,'a\na');
});

test('line separators, final terminators and blank rules do not invent list entries', () => {
  assert.deepEqual(cleanTextLines(''),{text:'',inputLines:0,outputLines:0,blankRemoved:0,duplicatesRemoved:0});
  assert.equal(cleanTextLines('a\r\nb\ra\n').text,'a\nb');
  assert.equal(cleanTextLines('a\r\nb\ra\n').inputLines,3);
  const preserved=cleanTextLines('a\n\n  \nb',{...defaultLineOptions,removeBlank:false,deduplicate:false});
  assert.equal(preserved.text,'a\n\n\nb'); assert.equal(preserved.outputLines,4);
  assert.equal(cleanTextLines('e\u0301\né').outputLines,2);
});

test('text sort modes are deliberate and input limits reject incomplete work', () => {
  assert.equal(cleanTextLines('item10\nitem2\nitem1',{...defaultLineOptions,sort:'natural'}).text,'item1\nitem2\nitem10');
  assert.equal(cleanTextLines('beta\nalpha',{...defaultLineOptions,sort:'asc'}).text,'alpha\nbeta');
  assert.equal(cleanTextLines('beta\nalpha',{...defaultLineOptions,sort:'desc'}).text,'beta\nalpha');
  assert.throws(()=>cleanTextLines('x'.repeat(1024*1024+1)),/1 MiB/);
  assert.throws(()=>cleanTextLines('x\n'.repeat(50001)),/50,000/);
  assert.throws(()=>cleanTextLines('x',{...defaultLineOptions,sort:'invalid'}),/output order/);
});

test('published cleanup fixtures and new keyword searches match the implementation', () => {
  const sections=practicalEditorial['duplicate-line-remover'].sections;
  const [input,expected]=sections[0].codeBlocks;
  assert.equal(cleanTextLines(input.code).text,expected.code);
  assert.equal(cleanTextLines(input.code,{...defaultLineOptions,ignoreCase:true}).text,sections[1].codeBlocks[0].code);
  const natural=practicalGuides[1].sections[2].codeBlocks;
  assert.equal(cleanTextLines(natural[0].code,{...defaultLineOptions,sort:'natural'}).text,natural[1].code);
  assert.ok(searchTools(tools,'二维码生成').some(t=>t.slug==='qr-code-generator'));
  assert.ok(searchTools(tools,'文本去重').some(t=>t.slug==='duplicate-line-remover'));
  assert.ok(searchTools(tools,'qr code svg','Image').some(t=>t.slug==='qr-code-generator'));
  assert.ok(searchTools(tools,'remove empty lines','Data').some(t=>t.slug==='duplicate-line-remover'));
});
