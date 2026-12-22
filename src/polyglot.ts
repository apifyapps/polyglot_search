// Logic from the original app.js, kept as it was, in a module that runs under node:test.

/** One row from an APIfy "polyglot_*" API: a property (e.g. "hello world") and its code per language id. */
export type PropertyRow = { property: string } & Record<string, string>;

/** property -> language id -> code */
export type PropertyIndex = Record<string, Record<string, string>>;

/** The six APIfy APIs the app reads, one per Hyperpolyglot language family. */
export const FAMILIES = ["cstyle", "cpp", "scripting", "interpreted", "lisp", "ml"] as const;
export type Family = (typeof FAMILIES)[number];

export const DEFAULT_APIFY_URL = "http://apify.heroku.com";

export function familyUrl(apifyUrl: string, family: Family): string {
  return `${apifyUrl.replace(/\/+$/, "")}/api/polyglot_${family}.json`;
}

/** APIfy answers JSONP with the rows as a JSON string. */
export function parseRows(data: string): PropertyRow[] {
  return JSON.parse(data);
}

/** parseFamily from the original app.js: skips empty code and code that contains "none". */
export function addFamily(index: PropertyIndex, rows: PropertyRow[]): PropertyIndex {
  for (const property of rows) {
    if (typeof index[property.property] == "undefined") {
      index[property.property] = {};
    }
    for (const lang in property) {
      if (lang != "property" && property[lang] && !property[lang].match(/none/)) {
        index[property.property][lang] = property[lang];
      }
    }
  }
  return index;
}

export function buildIndex(families: string[]): PropertyIndex {
  const index: PropertyIndex = {};
  for (const data of families) {
    addFamily(index, parseRows(data));
  }
  return index;
}

/** The parts of a DOM node that codeText reads. */
export interface TextNodeLike {
  nodeType: number;
  nodeName: string;
  nodeValue: string | null;
  childNodes: ArrayLike<TextNodeLike>;
}

/**
 * The text the 2012 highlight.js read from a code block: text nodes as they are,
 * <br> as a newline, other elements by their text. highlight.js 11 reads textContent,
 * which would drop the <br> line breaks in the scraped code, so the app passes it this.
 */
export function codeText(node: TextNodeLike): string {
  let text = "";
  for (let i = 0; i < node.childNodes.length; i++) {
    const child = node.childNodes[i];
    if (child.nodeType == 3) {
      text += child.nodeValue ?? "";
    } else if (child.nodeName == "BR") {
      text += "\n";
    } else {
      text += codeText(child);
    }
  }
  return text;
}
