// Pure logic for the Polyglot Programmer search: no DOM, so it runs under node:test.

/** One row from an APIfy "polyglot_*" API: a property (e.g. "hello world") and its code per language id. */
export type PropertyRow = { property: string } & Record<string, string | null | undefined>;

/** property -> language id -> code */
export type PropertyIndex = Record<string, Record<string, string>>;

/** The six APIfy APIs the app reads, one per Hyperpolyglot language family. */
export const FAMILIES = ["cstyle", "cpp", "scripting", "interpreted", "lisp", "ml"] as const;
export type Family = (typeof FAMILIES)[number];

export const DEFAULT_APIFY_URL = "http://apify.heroku.com";

export function familyUrl(apifyUrl: string, family: Family): string {
  return `${apifyUrl.replace(/\/+$/, "")}/api/polyglot_${family}.json`;
}

/** APIfy answers JSONP with the rows as a JSON string; accept an already parsed array too. */
export function parseRows(data: unknown): PropertyRow[] {
  const rows = typeof data === "string" ? JSON.parse(data) : data;
  if (!Array.isArray(rows)) {
    throw new TypeError("expected an array of properties");
  }
  return rows as PropertyRow[];
}

/**
 * Adds one family's rows to the index. As before, a language's code is skipped when
 * it is empty or contains "none" (Hyperpolyglot's marker for a missing feature).
 */
export function addFamily(index: PropertyIndex, rows: PropertyRow[]): PropertyIndex {
  for (const row of rows) {
    if (typeof row.property !== "string" || row.property === "") continue;
    const languages = (index[row.property] ??= {});
    for (const [lang, code] of Object.entries(row)) {
      if (lang !== "property" && typeof code === "string" && code !== "" && !/none/.test(code)) {
        languages[lang] = code;
      }
    }
  }
  return index;
}

export function buildIndex(families: unknown[]): PropertyIndex {
  const index: PropertyIndex = {};
  for (const data of families) {
    addFamily(index, parseRows(data));
  }
  return index;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/**
 * Turns a scraped HTML snippet into plain code text: <br> becomes a newline, other tags
 * are dropped, entities are decoded and tabs become four spaces. The old app put the
 * HTML straight into the page; plain text keeps the code the same without running
 * markup that came from another site.
 */
export function toCodeText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (entity, name: string) => {
      if (name[0] === "#") {
        const codePoint = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
        return Number.isFinite(codePoint) && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : entity;
      }
      return NAMED_ENTITIES[name.toLowerCase()] ?? entity;
    })
    .replace(/\t/g, "    ");
}

/** Property names for the search suggestions, sorted case-insensitively. */
export function propertyNames(index: PropertyIndex): string[] {
  return Object.keys(index).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
}

/** Finds a property by what the user typed, ignoring case and surrounding spaces. */
export function findProperty(index: PropertyIndex, typed: string): string | undefined {
  const wanted = typed.trim().toLowerCase();
  if (wanted === "") return undefined;
  return Object.keys(index).find((name) => name.toLowerCase() === wanted);
}
