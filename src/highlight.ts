// highlight.js with only the grammars that languages.json uses, to keep the bundle small.
import hljs from "highlight.js/lib/core";
import c from "highlight.js/lib/languages/c";
import clojure from "highlight.js/lib/languages/clojure";
import cpp from "highlight.js/lib/languages/cpp";
import csharp from "highlight.js/lib/languages/csharp";
import fortran from "highlight.js/lib/languages/fortran";
import go from "highlight.js/lib/languages/go";
import haskell from "highlight.js/lib/languages/haskell";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import lisp from "highlight.js/lib/languages/lisp";
import lua from "highlight.js/lib/languages/lua";
import objectivec from "highlight.js/lib/languages/objectivec";
import ocaml from "highlight.js/lib/languages/ocaml";
import perl from "highlight.js/lib/languages/perl";
import php from "highlight.js/lib/languages/php";
import python from "highlight.js/lib/languages/python";
import ruby from "highlight.js/lib/languages/ruby";
import scala from "highlight.js/lib/languages/scala";
import scheme from "highlight.js/lib/languages/scheme";
import sml from "highlight.js/lib/languages/sml";
import type { LanguageFn } from "highlight.js";

export const GRAMMARS: Record<string, LanguageFn> = {
  c,
  clojure,
  cpp,
  csharp,
  fortran,
  go,
  haskell,
  java,
  javascript,
  lisp,
  lua,
  objectivec,
  ocaml,
  perl,
  php,
  python,
  ruby,
  scala,
  scheme,
  sml,
};

for (const [name, grammar] of Object.entries(GRAMMARS)) {
  hljs.registerLanguage(name, grammar);
}

export default hljs;
