# Polyglot Programmer's Search Engine

Type a programming task ("hello world", "string length", ...) and see how to code it in
fortran c go cpp objectivec java csharp php perl python ruby lua javascript io common_lisp
scheme clojure emacs_lisp ml ocaml scala haskell, side by side.

It is built using:

* [Hyperpolyglot](http://hyperpolyglot.org) - side-by-side reference sheets for programming languages
* [APIfy](http://apify.heroku.com/resources/4ffc4e5075d798000100001d) - scrapes the Hyperpolyglot pages into JSON APIs
* Bootstrap, highlight.js and jQuery, with the browser code in TypeScript

## Running it locally

You need the Ruby in `.ruby-version` (4.0) and Node.js 22.18 or newer (24 recommended).

```sh
bundle install
npm install                    # also builds the browser assets into public/
APIFY_MOCK=1 bundle exec rackup  # http://localhost:9292
```

The original APIfy server (apify.heroku.com) is no longer online, so the app can't load
its code examples from there. `APIFY_MOCK=1` makes the app serve the sample data in
`mock_apify/api/` itself, in the same JSONP format APIfy used, and point the page at it.
To use another APIfy server instead, set `APIFY_URL` (for example
`APIFY_URL=https://apify.example.com bundle exec rackup`).

The browser code is TypeScript in `src/`, and the styles are SCSS in `styles/`.
`npm run build` bundles them, with jQuery, highlight.js and Bootstrap's CSS, into
`public/javascripts` and `public/stylesheets`. Those built files aren't committed,
so run the build before starting the app.

## Checking the data sources

```sh
npm run check-sources                                  # the APIfy server the app uses
npm run check-sources -- http://localhost:9292/mock-apify  # any other APIfy server
```

It fetches each of the six APIs (`polyglot_cstyle`, `polyglot_cpp`, `polyglot_scripting`,
`polyglot_interpreted`, `polyglot_lisp`, `polyglot_ml`) and reports which ones are broken.

## Tests

```sh
npm run typecheck  # TypeScript type check
npm test           # search and mock data tests
bundle exec rake test
```
