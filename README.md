# spidder-info

The website for [spidder](https://pypi.org/project/spidder/), the framework that compiles Python into web UIs: the landing page, docs, a tutorial, the component library and examples.

```
apps/web      Next.js 16 (App Router, Tailwind v4, motion, Lenis, Shiki)
apps/server   Express 5 + Prisma 7 + PostgreSQL: the waitlist API
```

## Contributing

Fixes and improvements are welcome. Start from an issue, and start work once a maintainer has
assigned it to you: a pull request without an assigned issue is closed without review. The
[contributing guide](CONTRIBUTING.md) has the rules, then how the site is put together. Everyone
taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md), and security problems are reported
privately, as [SECURITY.md](SECURITY.md) explains.

Components are developed in [spidder-dev/components](https://github.com/spidder-dev/components),
not here.

## Run it

```sh
pnpm install
pnpm db:up                          # Postgres 16 in Docker, on localhost:5435
cp apps/server/.env.example apps/server/.env
pnpm db:migrate                     # create the tables
pnpm dev                            # web on :3000, api on :4000
```

The site proxies `/api/*` to the API (`API_ORIGIN`, default `http://localhost:4000`), so the
browser never needs CORS. Without the API running, the page still works; only the waitlist
form fails, and it says so.

Port 5435 is used because 5433 and 5434 are taken by other local Postgres servers.

## The live demos are real

The two interactive demos on the landing page are not mock-ups. They are Python components in
`apps/web/spidder/`, compiled by the real `spidderc`, and the page runs the output. A
`MutationObserver` counts every DOM change they make, and those are the numbers shown beside them.

The compiler error messages in the "Honest errors" section are also real: files in
`apps/web/spidder/errors/` are compiled on purpose, and their output is captured.

The compiled files in `apps/web/public/live/` are committed, so building the site does not need
Rust or the compiler. After changing a demo, or after a compiler change, regenerate them with a
checkout of the compiler, [spidder-dev/spidder](https://github.com/spidder-dev/spidder) (private for now):

```sh
SPIDDER_REPO=/path/to/spidder pnpm demos
```

Without `SPIDDER_REPO`, `pnpm demos` looks for the compiler in a folder named `spidder` beside this
one, where `git clone` puts it.

The code shown on the page is read from these same files at build time, so it can't drift from
what runs.

The examples page (`/examples`) groups apps by topic, each putting two or three concepts together, with
tasks to practise on. Most are written for the site, in `apps/web/spidder/practice/`; `books.py`
fetches the JSON in `apps/web/public/practice/`. Team and the full apps are the compiler repo's own
`examples/`: `pnpm demos` copies them into `apps/web/spidder/examples/`, so edit those in the compiler
repo, not here. `team.py` fetches `/team.json` and `/team/<id>.json`, so those are copied to
`apps/web/public/`. `pnpm demos` compiles all of them. The topics, notes and practice tasks are in
`apps/web/src/lib/examples.ts`: when you change an app, check its tasks still make sense.

The components pages (`/components/<id>`) show each `spidder.ui` component's preview, live and as code.
The previews are not kept here: they are developed with the components in the public repository
[spidder-dev/components](https://github.com/spidder-dev/components), in its `previews/` folder. `pnpm demos`
takes them at the commit the compiler's `spidder.ui` was copied from, which the first line of the
compiler's built-in copy, `crates/spidder-compiler/library/spidder_ui.py`, names. So the pages show the components as that compiler ships them.
It rewrites their imports to `from spidder.ui import ...`, compiles them, and puts each source beside its
JavaScript in `apps/web/public/live/components/`, where the page reads it. `public/live/components/SOURCE`
records the commit. Files a preview fetches, such as `people.json`, are copied from that repository's
`public/` to `apps/web/public/`. To change a preview, change it there. To try previews the compiler has
not taken yet, run `COMPONENTS_REPO=/path/to/components pnpm demos`, with a checkout of that repository. The two demos of the
"Making it yours" page, in `apps/web/spidder/components/`, are the site's own.

The docs, the examples and the changelog are read a page at a time, with Previous and Next, as the
tutorial is. The docs' sections, in order, are in `apps/web/src/lib/docs.ts` and their text in
`apps/web/src/components/docs/content.tsx`; each one is its own page, `/docs/<id>`, and the first is
`/docs`. Old links to the single pages (`/docs#state`, `/examples#team`) still land on the right page.

The changelog page (`/changelog`) shows the compiler repo's `CHANGELOG.md`, which `pnpm demos`
copies to `apps/web/spidder/CHANGELOG.md`. Write releases there, not here. The build fails if the
newest release in it is not `site.version` in `apps/web/src/lib/site.ts`, so a release that reaches
the changelog also has to reach the rest of the site.

## Keep the claims true

Every number on the page comes from the spidder repo (`README.md` and `docs/PHASE-1.md` to
`docs/PHASE-10.md`, measured at the `v0.5.0` tag): 200 compiler tests, 869 browser checks, 374 of
374 answers matching CPython, 5,200 random list operations, 93 of 93 injected bugs (11 in Phase 1, 13 in
Phase 2, 10 in Phase 3, 8 in Phase 4, 7 in Phase 5, 10 in Phase 6, 11 in Phase 7, 12 in Phase 8, 6 in
Phase 9, 5 in Phase 10),
and the 1,000-row DOM operation counts. Bundle sizes are measured by `pnpm demos` into
`apps/web/public/live/learn/release/sizes.json`, and the pages read them from there. Update `apps/web/src/components/sections/Lists.tsx`
when those change. The facts used across the site live in `apps/web/src/lib/site.ts`.

`site.github` is `null` while the compiler's repo is private, so no dead link ships. Set it at launch.
`site.githubOrg` is the organization's public page, linked from the navbar and footer.

`pnpm demos` also captures what `spidder build` prints (`public/live/learn/build/`). Its first run
downloads Tailwind once, about 100 MB, into `~/.cache/spidder`. Build the demos with a committed
compiler: point `SPIDDER_REPO` at a clean checkout if the compiler repo has work in progress.

## Brand

`apps/web/src/components/brand/paths.ts` holds vector paths traced from the spidder logo artwork.
`SpiderMark` renders the spider in three variants (`outline` for dark grounds, `light`, `dark`), and
`Wordmark` the lettering.

## License

The code is under the [MIT license](LICENSE).

The spidder name, the spider logo and the spidder wordmark are not covered by it. You may use them
to refer to spidder, but not as the name or logo of your own project, product or fork. If you reuse
this code, replace them: they are in `apps/web/src/components/brand/`,
`apps/web/public/spidder-mark.svg`, `apps/web/src/app/icon.svg` and
`apps/web/src/app/opengraph-image.tsx`.
