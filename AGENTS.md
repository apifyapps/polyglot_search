# polyglot_search

Polyglot Programmer's Search Engine: type a programming task ("string length")
and see how to write it in about two dozen languages side by side. The data is
Hyperpolyglot's reference sheets, scraped into six APIfy APIs
(`polyglot_cstyle`, `polyglot_cpp`, `polyglot_scripting`,
`polyglot_interpreted`, `polyglot_lisp`, `polyglot_ml`). Sinatra on Ruby 4.0
with TypeScript in the browser. One of the APIfy apps (github.com/apifyapps).
The APIfy server is offline, so use the mock data when running or testing.

## Commands

```sh
bundle install && npm install        # npm install also builds public/
npm run build                        # src/ and styles/ -> public/javascripts, public/stylesheets
APIFY_MOCK=1 bundle exec rackup      # http://localhost:9292 on mock data
APIFY_URL=<url> bundle exec rackup   # another APIfy server
npm run typecheck && npm test        # type check, search and mock data tests
bundle exec rake test
npm run check-sources                # which of the six APIs still answer?
```

## Layout

- `app.rb`, `config.ru`: the Sinatra app; with `APIFY_MOCK=1` it serves `mock_apify/api/` in APIfy's JSONP format
- `src/polyglot.ts`: search logic (tested in `src/polyglot.test.ts`); `src/app.ts`, `src/highlight.ts`: page wiring and highlight.js
- `styles/`: SCSS; `scripts/build.mjs`: bundles TypeScript, SCSS, jQuery, highlight.js and Bootstrap CSS
- `views/`: Haml templates; `test/`: Ruby tests

## Conventions

- `public/javascripts/` and `public/stylesheets/` are build output; never commit them.
- Keep the mock APIs in the same shape as APIfy's so the app works against either.

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
