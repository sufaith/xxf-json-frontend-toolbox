import assert from 'node:assert/strict';
import test from 'node:test';
import { compareJson, jsonDiffSamples } from '../lib/json-diff.ts';
import { runTool } from '../lib/transformers.ts';
import { searchTools } from '../lib/tool-search.ts';
import { tools } from '../lib/tools.ts';
import { extraJsonEditorial, jsonComparisonGuide } from '../lib/extra-json-content.ts';

test('JSON diff default fixture distinguishes additions, removals and changes', () => {
  const result = compareJson(jsonDiffSamples.before,jsonDiffSamples.after);
  assert.deepEqual(result.summary,{added:1,removed:1,changed:1});
  assert.deepEqual(result.changes,[{kind:'removed',path:'/legacy',before:true},{kind:'added',path:'/region',after:'eu'},{kind:'changed',path:'/replicas',before:2,after:3}]);
  assert.equal(compareJson('{"b":2,"a":1}','{\n"a":1, "b":2}').equal,true);
});

test('JSON diff keeps types, null, empty keys, inherited names and pointer escaping distinct', () => {
  const result = compareJson('{"a/b":{"~x":1},"":null,"__proto__":false,"nil":null}','{"a/b":{"~x":"1"},"":false,"__proto__":null}');
  assert.deepEqual(result.changes,[{kind:'changed',path:'/',before:null,after:false},{kind:'changed',path:'/__proto__',before:false,after:null},{kind:'changed',path:'/a~1b/~0x',before:1,after:'1'},{kind:'removed',path:'/nil',before:null}]);
  assert.deepEqual(compareJson('null','[]').changes,[{kind:'changed',path:'',before:null,after:[]}]);
  assert.equal(compareJson('0','-0').equal,true);
});

test('array comparison follows positional rules or recursively counts unordered duplicates', () => {
  assert.deepEqual(compareJson('[1,2,1]','[1,1,2]').changes.map(c=>c.path),['/1','/2']);
  assert.equal(compareJson('[1,2,1]','[1,1,2]',true).equal,true);
  assert.equal(compareJson('[1,1,2]','[1,2,2]',true).equal,false);
  assert.equal(compareJson('[{"b":2,"a":[1,2]},false]','[false,{"a":[2,1],"b":2}]',true).equal,true);
  assert.deepEqual(compareJson('[null]','[null,0]').changes,[{kind:'added',path:'/1',after:0}]);
  assert.deepEqual(compareJson('[null,0]','[null]').changes,[{kind:'removed',path:'/1',before:0}]);
});

test('diff rejects syntax, unsafe integers, unbounded depth, size and incomplete reports', () => {
  assert.throws(()=>compareJson('{"x":1,}','{}'),/Original JSON/);
  assert.throws(()=>compareJson('{}','broken'),/Updated JSON/);
  assert.throws(()=>compareJson('9007199254740993','9007199254740992'),/precision/);
  assert.throws(()=>compareJson('1e309','null'),/precision/);
  assert.throws(()=>compareJson('['.repeat(102)+'0'+']'.repeat(102),'[]'),/nesting/);
  assert.throws(()=>compareJson(JSON.stringify('x'.repeat(2*1024*1024)),'[]'),/2 MiB/);
  assert.throws(()=>compareJson('[]',JSON.stringify(Array.from({length:2001},()=>0))),/2,000 differences/);
  assert.equal(compareJson('{"x":1,"x":2}','{"x":2}').equal,true);
});

test('JSON string escaping round-trips text exactly and rejects non-string decode input', async () => {
  for(const value of ['', '  ', '\n\t\r', 'Hello "Ada"\nC:\\projects\\demo', '你好 🚀', '\\u0041', '<script>&</script>', '\u0000']) {
    const escaped=await runTool('json-escape-unescape',value);
    assert.equal(escaped,JSON.stringify(value));
    assert.equal(await runTool('json-escape-unescape',escaped,{direction:1}),value);
  }
  for(const bad of ['{}','[]','null','123','true','"\\q"',"'hello'",'"unterminated']) await assert.rejects(runTool('json-escape-unescape',bad,{direction:1}));
});

test('published string examples and guide comparisons reproduce their outputs', async () => {
  const sections=extraJsonEditorial['json-escape-unescape'].sections;
  for(const [id,direction] of [['escape-json-string',0],['unescape-json-string',1]]) {
    const [input,expected]=sections.find(s=>s.id===id).codeBlocks;
    assert.equal(await runTool('json-escape-unescape',input.code,{direction}),expected.code);
  }
  const guidePair=jsonComparisonGuide.sections[1].codeBlocks;
  assert.deepEqual(compareJson(guidePair[0].code,guidePair[1].code).summary,{added:1,removed:1,changed:1});
});

test('tool search matches task aliases and all query terms while respecting categories', () => {
  assert.ok(searchTools(tools,' JSON   DIFF ').some(t=>t.slug==='json-diff'));
  assert.deepEqual(searchTools(tools,'图片拼接').map(t=>t.slug),['photo-collage-maker']);
  assert.ok(searchTools(tools,'反转义','Encoding').some(t=>t.slug==='json-escape-unescape'));
  assert.equal(searchTools(tools,'图片拼接','JSON').length,0);
  assert.equal(searchTools(tools,'xyznosuchtool').length,0);
  assert.equal(searchTools(tools,'').length,tools.length);
  assert.ok(searchTools(tools,'compare two json files').some(t=>t.slug==='json-diff'));
  assert.ok(searchTools(tools,'image compression').some(t=>t.slug==='image-compressor'));
  assert.ok(searchTools(tools,'json comparison').some(t=>t.slug==='json-diff'));
});
