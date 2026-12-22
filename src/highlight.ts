// highlight.js with only the grammars that languages.json uses, to keep the bundle small.
import hljs from "highlight.js/lib/core";
import cpp from "highlight.js/lib/languages/cpp";
import csharp from "highlight.js/lib/languages/csharp";
import go from "highlight.js/lib/languages/go";
import haskell from "highlight.js/lib/languages/haskell";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import lisp from "highlight.js/lib/languages/lisp";
import lua from "highlight.js/lib/languages/lua";
import objectivec from "highlight.js/lib/languages/objectivec";
import perl from "highlight.js/lib/languages/perl";
import php from "highlight.js/lib/languages/php";
import python from "highlight.js/lib/languages/python";
import ruby from "highlight.js/lib/languages/ruby";
import scala from "highlight.js/lib/languages/scala";
import type { LanguageFn } from "highlight.js";

const GRAMMARS: Record<string, LanguageFn> = {
  cpp,
  csharp, // also answers to "cs", the class the page uses for C#
  go,
  haskell,
  java,
  javascript,
  lisp,
  lua,
  objectivec,
  perl,
  php,
  python,
  ruby,
  scala,
};

for (const [name, grammar] of Object.entries(GRAMMARS)) {
  hljs.registerLanguage(name, grammar);
}

export default hljs;
