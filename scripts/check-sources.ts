// Checks whether the APIfy APIs the app reads still answer with usable data.
//   npm run check-sources                       # the live APIfy server the app uses
//   npm run check-sources -- http://localhost:9292/mock-apify   # any other APIfy server
// Exits with 1 when any source is broken.
import { DEFAULT_APIFY_URL, FAMILIES, familyUrl, parseRows } from "../src/polyglot.ts";

const apifyUrl = process.argv[2] ?? process.env.APIFY_URL ?? DEFAULT_APIFY_URL;
let broken = 0;

for (const family of FAMILIES) {
  const url = familyUrl(apifyUrl, family);
  let verdict: string;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "follow" });
    if (!response.ok) {
      verdict = `BROKEN (HTTP ${response.status})`;
    } else {
      const body = unwrapJsonp(await response.text());
      const rows: unknown = typeof body === "string" ? parseRows(body) : body;
      verdict = Array.isArray(rows) && rows.length > 0 ? `ok (${rows.length} properties)` : "BROKEN (no properties)";
    }
  } catch (error) {
    const reason = error instanceof Error ? (error.cause instanceof Error ? error.cause.message : error.message) : String(error);
    verdict = `BROKEN (${reason})`;
  }
  if (verdict.startsWith("BROKEN")) broken++;
  console.log(`${family.padEnd(12)} ${verdict}  ${url}`);
}

process.exitCode = broken > 0 ? 1 : 0;

/** Accepts plain JSON or a JSONP body like `cb("...")`. */
function unwrapJsonp(body: string): unknown {
  const text = body.trim();
  const jsonp = /^[\w.$]+\(([\s\S]*)\);?$/.exec(text);
  return JSON.parse(jsonp ? jsonp[1] : text);
}
