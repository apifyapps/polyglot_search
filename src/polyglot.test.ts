import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FAMILIES, addFamily, buildIndex, codeText, familyUrl, parseRows, type PropertyIndex, type TextNodeLike } from "./polyglot.ts";
import hljs from "./highlight.ts";

// The language ids and highlight classes, as views/index.haml lists them.
const indexHaml = readFileSync(new URL("../views/index.haml", import.meta.url), "utf8");
const hamlList = (name: string): string[] =>
  JSON.parse(new RegExp(`^- ${name} = (\\[.*\\])$`, "m").exec(indexHaml)![1].replaceAll("'", '"'));
const languages = hamlList("languages");
const highlightClasses = hamlList("language_highlight_class");

const mockFamily = (family: string): string =>
  // Served as a JSON string, the way APIfy and the mock answer over JSONP.
  readFileSync(new URL(`../mock_apify/api/polyglot_${family}.json`, import.meta.url), "utf8");

test("familyUrl builds the APIfy API address", () => {
  assert.equal(familyUrl("http://apify.heroku.com", "cstyle"), "http://apify.heroku.com/api/polyglot_cstyle.json");
  assert.equal(familyUrl("/mock-apify/", "ml"), "/mock-apify/api/polyglot_ml.json");
});

test("parseRows parses the JSON string APIfy sends", () => {
  const rows = [{ property: "comment", c: "/* */" }];
  assert.deepEqual(parseRows(JSON.stringify(rows)), rows);
});

test("addFamily merges languages from several families and skips empty or 'none' code", () => {
  const index: PropertyIndex = {};
  addFamily(index, [{ property: "if", c: "if (x)", go: "<em>none</em>" }]);
  addFamily(index, [{ property: "if", ruby: "if x", perl: "" }]);
  assert.deepEqual(index, { if: { c: "if (x)", ruby: "if x" } });
});

test("the mock data covers every language on the page", () => {
  const index = buildIndex(FAMILIES.map(mockFamily));
  const seen = new Set(Object.values(index).flatMap((codes) => Object.keys(codes)));
  assert.deepEqual([...seen].sort(), [...languages].sort());
  assert.equal(Object.keys(index["hello world"]).length, languages.length);
  assert.equal(index["ternary operator"].go, undefined, "Go has no ternary, so it is left out");
});

test("codeText reads <br> as a newline, like the 2012 highlight.js", () => {
  const text = (value: string): TextNodeLike => ({ nodeType: 3, nodeName: "#text", nodeValue: value, childNodes: [] });
  const element = (name: string, ...children: TextNodeLike[]): TextNodeLike => ({ nodeType: 1, nodeName: name, nodeValue: null, childNodes: children });
  const code = element("CODE", text("int main()"), element("BR"), text("{"), element("BR"), element("B", text("\treturn 0;")), element("BR"), text("}"));
  assert.equal(codeText(code), "int main()\n{\n\treturn 0;\n}");
});

test("every highlight class on the page is a registered highlight.js language", () => {
  assert.equal(highlightClasses.length, languages.length);
  for (const name of highlightClasses) {
    assert.ok(hljs.getLanguage(name.trim()), `${name} is not registered`);
  }
});
