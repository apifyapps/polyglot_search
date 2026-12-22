// Builds the browser assets into public/:
//   src/app.ts            -> public/javascripts/app.js (bundled with jQuery and highlight.js)
//   styles/styles.scss    -> public/stylesheets/styles.css
//   Bootstrap's CSS       -> public/stylesheets/bootstrap.min.css
//   highlight.js Zenburn (base16) -> public/stylesheets/zenburn.css
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { build } from "esbuild";
import * as sass from "sass";

const require = createRequire(import.meta.url);

await mkdir("public/javascripts", { recursive: true });
await mkdir("public/stylesheets", { recursive: true });

await build({
  entryPoints: ["src/app.ts"],
  outfile: "public/javascripts/app.js",
  bundle: true,
  format: "iife",
  target: "es2020",
  minify: true,
  sourcemap: true,
  logLevel: "info",
});

const { css } = sass.compile("styles/styles.scss", { style: "compressed" });
await writeFile("public/stylesheets/styles.css", css);

await copyFile(require.resolve("bootstrap/dist/css/bootstrap.min.css"), "public/stylesheets/bootstrap.min.css");
await copyFile(require.resolve("highlight.js/styles/base16/zenburn.min.css"), "public/stylesheets/zenburn.css");

console.log("Built public/javascripts/app.js and public/stylesheets/*.css");
