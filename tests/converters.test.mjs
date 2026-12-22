import assert from "node:assert/strict";
import test from "node:test";
import { load } from "js-yaml";
import { convertUtf8 } from "../lib/utf8.ts";
import { propertiesToYaml } from "../lib/properties-to-yaml.ts";
import { compareAudience } from "../lib/jwt-time-claims.ts";
import { hlsArgs, hlsCommand } from "../lib/hls-encoder.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";
import { readFile } from "node:fs/promises";

test("UTF-8 round trips multilingual text including BOM and whitespace", () => {
  for (const format of ["hex","decimal","percent"]) {
    for (const text of ["\uFEFFa\r\n", "  ", "中é🚀", "\0", "e\u0301"]) {
      const {output,bytes,points} = convertUtf8(text,true,format);
      assert.deepEqual(convertUtf8(output,false,format),{output:text,bytes,points});
    }
  }
  assert.deepEqual(convertUtf8("0x41, C3A9 E4B8AD F09F9A80",false,"hex"),{output:"Aé中🚀",bytes:10,points:4});
  assert.equal(convertUtf8("195, 169",false,"decimal").output,"é");
  assert.equal(convertUtf8("%c3%A9",false,"percent").output,"é");
});

test("UTF-8 rejects incomplete, overlong, malformed and out-of-range bytes", () => {
  for (const invalid of ["c3","c080","a","zz","EDA080","F4908080","0x","41,,42"]) assert.throws(()=>convertUtf8(invalid,false,"hex"));
  assert.throws(()=>convertUtf8("256",false,"decimal"));
  assert.throws(()=>convertUtf8("%c3%a",false,"percent"));
  assert.throws(()=>convertUtf8("\ud800",true,"hex"));
  assert.throws(()=>convertUtf8("a".repeat(200001),true,"hex"));
});

test("Java properties parse escaped separators, continuations and Unicode into strings", () => {
  const input = "# test\r\n  ! skip me\nname\\ with\\ space: abc\nservice.id=0010\nservice.on true\ncity=\\u4e0a\\u6d77\nurl\\:id=a\\\n  b\nempty=\npath=C:\\\\apps\n";
  const result=propertiesToYaml(input);
  assert.equal(result.count,7);
  assert.deepEqual(load(result.output),{"name with space":"abc", service:{id:"0010",on:"true"}, city:"上海","url:id":"ab",empty:"",path:"C:\\apps"});
  assert.deepEqual(load(propertiesToYaml("app=demo\napp.port=8080",false).output),{app:"demo","app.port":"8080"});
});

test("properties reject collisions instead of overwriting, and isolate special names", () => {
  for(const source of ["a=b\na=c","a=b\na.b=c","a.b=c\na=b","a=b\n\\u0061=d"]) assert.throws(()=>propertiesToYaml(source),/line 2/);
  for(const source of ["! empty","a=\\u1","a=\\ud800","bad..path=2","a=b\\"]) assert.throws(()=>propertiesToYaml(source));
  const {output}=propertiesToYaml("__proto__.field=ok\nconstructor=42");
  assert.equal(load(output)["__proto__"].field,"ok");
  assert.equal({}.field,undefined);
});

test("audience check only matches whole strings in a well-formed claim", () => {
  assert.match(compareAudience({aud:"api"},"api"),/match · unverified/);
  assert.match(compareAudience({aud:["one","api"]},"api"),/match · unverified/);
  for(const expected of ["API","api ","ap"]) assert.match(compareAudience({aud:"api"},expected),/No exact/);
  for(const aud of [[],["api",1],false,null]) assert.match(compareAudience({aud},"api"),/Expected/);
  assert.match(compareAudience({},"api"),/No aud/);
});

test("all encoder presets share their CLI and browser parameters", () => {
  for(const crf of ["18","23","28"]) for(const seconds of ["4","6","10"]) {
    const args=hlsArgs("input.mp4",seconds,crf);
    assert.equal(args[args.indexOf("-crf")+1],crf);
    assert.equal(args[args.indexOf("-hls_time")+1],seconds);
    assert.deepEqual(hlsCommand(seconds,crf).replaceAll("'","").split(" ").slice(1),args);
  }
  assert.throws(()=>hlsCommand("4;other","28"));
});

test("target searches, homepage, prior landing pages and guides link to each new tool", async () => {
  const html = path=>readFile(new URL("../out/"+path+"index.html",import.meta.url),"utf8");
  for(const [slug,query,guide,from] of [
    ["utf-8-decoder","utf-8 decoder","decode-utf-8-hex-to-text",["base64-encoder-decoder","url-encoder-decoder"]],
    ["properties-to-yaml","convert properties to yaml online tool","convert-application-properties-to-yaml",["json-to-yaml"]],
  ]) {
    assert.ok(searchTools(tools,query).some(t=>t.slug===slug));
    for(const path of ["","guides/"+guide+"/",...from.map(p=>"tools/"+p+"/")]) {
      assert.ok((await html(path)).includes('href="/tools/'+slug+'/"'), path);
    }
    assert.ok((await html("tools/"+slug+"/")).includes('href="/guides/'+guide+'/"'));
  }
});
