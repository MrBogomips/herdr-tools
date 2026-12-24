# herdr-tools site

The source of <https://mrbogomips.github.io/herdr-tools/>: the documentation of the plugins and
herdr-jump, and a home page the visitor can play with: agents that wait in herdr-jump's order, their
own space names sorted and coloured by Space Herder, a tab that follows its agent.

It is an Astro site on Starlight, themed and checked by the MrBogomips site harness:
`@mrbogomips/theme` gives the look (the line design), the header and footer, the language
switch and the theme switch; `@mrbogomips/components` gives the drawing helpers, the buttons and the
icons the home page is made with; `@mrbogomips/seo` gives the metadata, the sitemap, `llms.txt`, the Markdown copies and the
gates. The site's URL, base path, languages, colour, repository and edit links come from its entry, `herdr-tools`, in
the harness's registry.

## Build and preview

Requirements: Node 24, pnpm 11 and `python3` (the build reads Space Herder's palettes
and runs auto-tab-name's naming with it).

```bash
cd site
pnpm install
pnpm build                  # astro build, then the harness's build checks
pnpm preview                # http://localhost:4321/herdr-tools/
```

The harness packages are private on GitHub Packages: a developer reads them with a classic token
that has only `read:packages`, in the user-level `~/.npmrc`, never in the repository; the site's
own `.npmrc` holds only the registry of the `@mrbogomips` scope.

## The site-kit plugin

The repository requires the `site-kit` Claude Code plugin (it draws the site's images). The declaration is
committed in `.claude/settings.json` at the repository root: the `web-platform` marketplace, the plugin
enabled, and a SessionStart hook that checks it is installed. `check:static` fails with the rule
`site-kit-declaration` while the declaration is incomplete. Each checkout installs the plugin once, from
`site/`, then restarts the session from the repository root:

```bash
pnpm exec mrbogomips-seo site-kit install   # reads github.com/MrBogomips/web-platform
pnpm exec mrbogomips-seo site-kit setup     # writes or completes the declaration; a repeat run changes nothing
```

## Gates

```bash
pnpm exec mrbogomips-seo check:static dist --site herdr-tools
pnpm exec mrbogomips-seo check:browser dist --site herdr-tools    # needs: pnpm exec playwright install chromium
pnpm exec mrbogomips-seo check:previews dist --site herdr-tools
```

The browser checks compare the text of each page with and without JavaScript, so anything a script
draws must already be in the static HTML: every part of the home renders its first state at build
time, with the same functions the browser goes on with. Mark panels that show one at a time
`data-parity-panel`, and short labels a script rewrites `data-parity-ignore` (300 characters a page).

## The home

`index.mdx` and its Italian twin only render `src/components/home/Home.astro`.

- **Words**, in both languages, in `text.ts`; commands and addresses in `links.ts`.
- **The opening** (`Opening.astro`, `flow.ts`, `play-flow.ts`): six agents as six lines, solid at work
  and dotted while they wait, that run on into herdr-jump's list. `queue.mjs` holds its rules, the order
  of the list and how a wait is written, and `test_queue.py` compares them with the Spoon's Lua modules.
- **The sidebar** (`Spaces.astro`, `weave.ts`, `play-spaces.ts`): the playground, on `herd.js`. Its
  headings keep the anchors `#try-it-in-your-browser` and `#provalo-nel-browser`, and the section `#try`,
  which the documentation and Space Herder's README link to.
- **The tab** (`Tabs.astro`, `play-tabs.ts`): the names come from auto-tab-name's own `naming.py`.
- **Drawings are never scaled.** Each is drawn twice, for a wide and for a narrow page, in units of a
  sixteenth of a rem, and CSS shows one: the numbers of `flow.ts` and `weave.ts` are those of
  `opening.css` and `sections.css`. After a change, look at every width from 320 to 1920 px.

## Layout

| Path | What it holds |
| --- | --- |
| `astro.config.mjs` | One call to the harness's `defineSiteConfig`: title, value proposition, navigation, sidebar |
| `src/content/docs/` | The pages in MDX, English at the root and Italian under `it/` |
| `src/components/` | `Version`, `MinHerdr`, `PaletteCount`; the palettes, auto-tab-name's tab bar, herdr-jump's menu bar icon |
| `src/components/home/` | The home page |
| `src/lib/repo.ts` | Reads versions from the manifests and the Spoon, the palettes from `space-herder/palettes.py` and tab names from `auto-tab-name/naming.py` |
| `src/scripts/herd.js` | Space Herder's sort and colour rules, ported for the browser |
| `redirects.json` | The old `.html` addresses, served as redirect stubs |

## Single sources

The site keeps no second copy of what the plugins already hold:

- Screenshots are imported from `space-herder/docs/` and `herdr-jump/docs/`; the build serves them
  as WebP with a PNG fallback.
- The palettes come from `space-herder/palettes.py`, read by Python at build time.
- `<Version of="<plugin>" />`, `<MinHerdr of="<plugin>" />` and `<PaletteCount />` are filled from the
  manifests, the Spoon's `obj.version` and `obj.minHerdrVersion` (`of="herdr-jump"`) and the
  palettes; `<MinHerdr />` alone is the highest minimum, the Herdr the whole suite needs. An unknown
  tool fails the build, and a page that spells out a version by hand fails the tests.

## Tests

```bash
cd site && python3 -m unittest -v
```

- `test_site.py`: every plugin has its page, a link from the home page and its install line; no
  page spells out a version; images come from the plugins' `docs/` folders; every Italian page has
  an English source.
- `test_herd.py`: `herd.js`, run under node, sorts and colours like Space Herder's Python for every
  palette, in hash and sticky mode, both with the platform's SHA-256 and with its own (used on
  pages served over plain HTTP). Skipped when node is missing; CI has it.
- `test_queue.py`: the home's list orders and times its agents like herdr-jump's `attention.lua` and
  `since.lua`. Skipped when node or Lua is missing: CI's job has no Lua, so run it by hand after a change.

## Deploy

`.github/workflows/site.yml` tests, builds, runs the gates and publishes the site on every push to
`main` that touches it, the manifests, the screenshots or the palettes. GitHub Pages must use
"GitHub Actions" as its source.

The customer names in the demos are fictional (ACME, Globex, Initech, Lumon).
