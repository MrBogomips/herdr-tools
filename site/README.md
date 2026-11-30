# herdr-tools site

The source of <https://mrbogomips.github.io/herdr-tools/>: the documentation of the plugins and
herdr-jump, with an animated session on the home page and a playground that sorts and colours the
visitor's own space names with Space Herder's rules.

It is an Astro site on Starlight, themed and checked by the MrBogomips site harness:
`@mrbogomips/theme` gives the look, the header and footer, the language switch and the theme
toggles; `@mrbogomips/seo` gives the metadata, the sitemap, `llms.txt`, the Markdown copies and the
gates. The site's URL, base path, languages, mark and inks come from its entry, `herdr-tools`, in
the harness's registry.

## Build and preview

Requirements: Node 24, pnpm 11 and `python3` (the build reads Space Herder's palettes with it).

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
draws must already be in the static HTML: the playground renders its first result at build time,
and the home demo, which is decorative, draws its text from `data-text` attributes in CSS.

## Layout

| Path | What it holds |
| --- | --- |
| `astro.config.mjs` | One call to the harness's `defineSiteConfig`: title, sidebar, edit link, styles |
| `src/content/docs/` | The pages in MDX, English at the root and Italian under `it/` (home and install) |
| `src/components/` | `Version`, `MinHerdr`, `PaletteCount`; the demo, the playground, the palettes and auto-tab-name's tab bar |
| `src/lib/repo.ts` | Reads versions from the manifests and the Spoon, and the palettes from `space-herder/palettes.py` |
| `src/scripts/herd.js` | Space Herder's sort and colour rules, ported for the browser |
| `src/scripts/demo.js`, `playground.js` | The home page's animated session and its "try it" section |
| `src/styles/site.css` | The terminal mocks and swatches, on the harness's tokens |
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

## Deploy

`.github/workflows/site.yml` tests, builds, runs the gates and publishes the site on every push to
`main` that touches it, the manifests, the screenshots or the palettes. GitHub Pages must use
"GitHub Actions" as its source.

The customer names in the demos are fictional (ACME, Globex, Initech, Lumon).
