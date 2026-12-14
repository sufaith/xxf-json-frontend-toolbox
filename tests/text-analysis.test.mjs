import assert from 'node:assert/strict';
import test from 'node:test';
import { Worker } from 'node:worker_threads';
import { evaluateRegex } from '../public/workers/regex-tester.js';
import { countText, textCounterSample } from '../lib/text-counter.ts';
import { regexSample } from '../lib/regex-config.ts';
import { searchTools } from '../lib/tool-search.ts';
import { tools } from '../lib/tools.ts';

test('actual regex worker engine returns sample offsets and numbered and named groups', () => {
  const result=evaluateRegex(regexSample);
  assert.deepEqual(result.matches,[{text:'item-12',start:0,end:7,groups:['item','12'],namedGroups:{item:'item'}},{text:'item-7',start:13,end:19,groups:['item','7'],namedGroups:{item:'item'}}]);
  assert.equal(result.truncated,false);
  assert.equal(evaluateRegex({...regexSample,flags:''}).matches.length,1);
  const optional=evaluateRegex({pattern:'(?<x>a)?(b*)',flags:'',text:''}).matches[0];
  assert.deepEqual(optional.groups,[null,'']); assert.deepEqual(optional.namedGroups,{x:null});
});

test('regex flags and UTF-16 positions follow native JavaScript semantics', () => {
  assert.deepEqual(evaluateRegex({pattern:'a',flags:'g',text:'🚀a'}).matches.map(m=>[m.start,m.end]),[[2,3]]);
  assert.equal(evaluateRegex({pattern:'a',flags:'gi',text:'A a'}).matches.length,2);
  assert.equal(evaluateRegex({pattern:'^item-\\d+$',flags:'g',text:'item-1\nother\nitem-2'}).matches.length,0);
  assert.equal(evaluateRegex({pattern:'^item-\\d+$',flags:'gm',text:'item-1\nother\nitem-2'}).matches.length,2);
  assert.equal(evaluateRegex({pattern:'a.b',flags:'s',text:'a\nb'}).matches.length,1);
  assert.equal(evaluateRegex({pattern:'a',flags:'gy',text:'a a'}).matches.length,1);
  assert.equal(evaluateRegex({pattern:'a',flags:'y',text:'ba'}).matches.length,0);
});

test('empty regex matches advance safely with and without Unicode mode', () => {
  assert.deepEqual(evaluateRegex({pattern:'(?:)',flags:'gu',text:'🚀'}).matches.map(m=>m.start),[0,2]);
  assert.deepEqual(evaluateRegex({pattern:'(?:)',flags:'g',text:'🚀'}).matches.map(m=>m.start),[0,1,2]);
  assert.deepEqual(evaluateRegex({pattern:'^$',flags:'g',text:''}).matches.map(m=>m.start),[0]);
});

test('invalid regex and capped reports cannot masquerade as complete results', () => {
  assert.throws(()=>evaluateRegex({pattern:'[',flags:'g',text:'a'}),/regular expression|character class/i);
  assert.throws(()=>evaluateRegex({pattern:'a',flags:'gg',text:'a'}),/flags/i);
  assert.throws(()=>evaluateRegex({pattern:'a',flags:'d',text:'a'}),/Supported flags/);
  assert.throws(()=>evaluateRegex({pattern:'x'.repeat(2001),flags:'',text:''}),/2,000/);
  assert.throws(()=>evaluateRegex({pattern:'a',flags:'',text:'a'.repeat(100001)}),/100,000/);
  assert.throws(()=>evaluateRegex({pattern:'('.repeat(51)+'a'+')'.repeat(51),flags:'',text:'a'}),/50 capturing/);
  const capped=evaluateRegex({pattern:'a',flags:'g',text:'a'.repeat(501)});
  assert.equal(capped.matches.length,500); assert.equal(capped.truncated,true);
  const sizeCapped=evaluateRegex({pattern:'(?=(a+))',flags:'g',text:'a'.repeat(2000)});
  assert.equal(sizeCapped.truncated,true); assert.ok(sizeCapped.matches.length<500);
});

test('a pathological regex runs off the main thread and can be terminated', async () => {
  const url=new URL('../public/workers/regex-tester.js',import.meta.url).href;
  const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads'); import(workerData).then(m=>{parentPort.postMessage('ready');parentPort.on('message',req=>{parentPort.postMessage('started');parentPort.postMessage(m.evaluateRegex(req));});});`,{eval:true,workerData:url});
  try {
    await new Promise((resolve,reject)=>{worker.once('message',resolve);worker.once('error',reject);});
    const started=new Promise(resolve=>worker.once('message',resolve));
    worker.postMessage({pattern:'^(a+)+(?=b)$',flags:'',text:'a'.repeat(60)+'!'});
    assert.equal(await started,'started');
    const alive=await new Promise(resolve=>setTimeout(()=>resolve(true),30));
    assert.equal(alive,true); assert.equal(typeof await worker.terminate(),'number');
  } finally { await worker.terminate(); }
});

test('word counter default fixture separates visible units from encoded lengths', () => {
  assert.deepEqual(countText(textCounterSample),{locale:'en',words:2,graphemes:14,nonWhitespaceGraphemes:12,codePoints:14,utf16Units:15,utf8Bytes:17,lines:1,paragraphs:1});
  const rocket=countText('🚀'); assert.deepEqual([rocket.graphemes,rocket.codePoints,rocket.utf16Units,rocket.utf8Bytes],[1,1,2,4]);
  const accent=countText('e\u0301'); assert.deepEqual([accent.graphemes,accent.codePoints,accent.utf16Units,accent.utf8Bytes],[1,2,2,3]);
  const family=countText('👩‍👩‍👧‍👦'); assert.deepEqual([family.graphemes,family.codePoints,family.utf16Units,family.utf8Bytes],[1,7,11,25]);
});

test('text counts handle blank input, word locale, paragraphs and line terminators explicitly', () => {
  assert.deepEqual(countText(''),{locale:'en',words:0,graphemes:0,nonWhitespaceGraphemes:0,codePoints:0,utf16Units:0,utf8Bytes:0,lines:0,paragraphs:0});
  const counts=countText('alpha\r\nbeta\r\n \r\ngamma\r\n');assert.equal(counts.lines,4);assert.equal(counts.paragraphs,2);
  assert.equal(countText('a\nb').utf8Bytes,3); assert.equal(countText('a\r\nb').utf8Bytes,4);
  assert.equal(countText('你好','zh').words,1); assert.equal(countText('  \n\t').nonWhitespaceGraphemes,0);
  assert.throws(()=>countText('a'.repeat(100001)),/100,000/);
  assert.throws(()=>countText('a','xx'),/English or Chinese/);
});

test('new task keywords find the correct tools', () => {
  assert.ok(searchTools(tools,'正则测试').some(t=>t.slug==='regex-tester'));
  assert.ok(searchTools(tools,'字数统计').some(t=>t.slug==='word-counter'));
  assert.ok(searchTools(tools,'regex capture groups','Frontend').some(t=>t.slug==='regex-tester'));
  assert.ok(searchTools(tools,'utf8 byte counter','Data').some(t=>t.slug==='word-counter'));
});
