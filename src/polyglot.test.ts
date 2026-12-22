import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  FAMILIES,
  addFamily,
  buildIndex,
  familyUrl,
  findProperty,
  parseRows,
  propertyNames,
  toCodeText,
  type PropertyIndex,
} from "./polyglot.ts";
import { GRAMMARS } from "./highlight.ts";

type Language = { id: string; name: string; highlight: string };
const languages: Language[] = JSON.parse(readFileSync(new URL("../languages.json", import.meta.url), "utf8"));
const mockFamily = (family: string): string =>
  // Served as a JSON string, the way APIfy and the mock answer over JSONP.
  readFileSync(new URL(`../mock_apify/api/polyglot_${family}.json`, import.meta.url), "utf8");

test("familyUrl builds the APIfy API address", () => {
  assert.equal(familyUrl("http://apify.heroku.com", "cstyle"), "http://apify.heroku.com/api/polyglot_cstyle.json");
  assert.equal(familyUrl("/mock-apify/", "ml"), "/mock-apify/api/polyglot_ml.json");
});

test("parseRows accepts the JSON string APIfy sends and a parsed array", () => {
  const rows = [{ property: "comment", c: "/* */" }];
  assert.deepEqual(parseRows(JSON.stringify(rows)), rows);
  assert.deepEqual(parseRows(rows), rows);
  assert.throws(() => parseRows('{"not":"an array"}'), TypeError);
});

test("addFamily merges languages from several families and skips missing code", () => {
  const index: PropertyIndex = {};
  addFamily(index, [{ property: "if", c: "if (x)", go: "<em>none</em>" }]);
  addFamily(index, [{ property: "if", ruby: "if x", perl: "", python: null }, { property: "", ruby: "x" }]);
  assert.deepEqual(index, { if: { c: "if (x)", ruby: "if x" } });
});

test("the mock data covers every language on the page", () => {
  const index = buildIndex(FAMILIES.map(mockFamily));
  const seen = new Set(Object.values(index).flatMap((codes) => Object.keys(codes)));
  assert.deepEqual([...seen].sort(), languages.map((l) => l.id).sort());
  assert.ok(Object.keys(index["hello world"]).length === languages.length);
  assert.equal(index["ternary operator"].go, undefined, "Go has no ternary, so it is left out");
});

test("toCodeText turns scraped HTML into plain code", () => {
  assert.equal(
    toCodeText('#include &lt;stdio.h&gt;<br>int main(void)<BR/>{<br />\tputs("hi &amp; bye");<br>}'),
    '#include <stdio.h>\nint main(void)\n{\n    puts("hi & bye");\n}',
  );
  assert.equal(toCodeText("<b>x</b> &#62; &#x3c; &quot;&#39;&nbsp;&unknown;"), 'x > < "\' &unknown;');
  assert.equal(toCodeText("&lt;script&gt;alert(1)&lt;/script&gt;"), "<script>alert(1)</script>");
  assert.equal(toCodeText("<script>alert(1)</script>"), "alert(1)");
});

test("propertyNames sorts suggestions and findProperty matches what was typed", () => {
  const index: PropertyIndex = { "hello world": {}, comment: {}, Arrays: {} };
  assert.deepEqual(propertyNames(index), ["Arrays", "comment", "hello world"]);
  assert.equal(findProperty(index, "  Hello World "), "hello world");
  assert.equal(findProperty(index, "hello"), undefined);
  assert.equal(findProperty(index, ""), undefined);
});

test("every language has a highlight.js grammar", () => {
  for (const language of languages) {
    assert.ok(GRAMMARS[language.highlight], `${language.id} uses ${language.highlight}, which is not registered`);
  }
});
