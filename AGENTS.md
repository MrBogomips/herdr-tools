# herdr-tools

A public suite of Herdr plugins (MIT, github.com/MrBogomips/herdr-tools). Each plugin installs on its
own with `herdr plugin install MrBogomips/herdr-tools/<plugin>`.

## Conventions

- One folder per plugin (`<plugin>/`): `herdr-plugin.toml`, `README.md`, `config.example.json`, code,
  and its tests next to it (`test_*.py`, including `test_manifest.py`). Plugin id `mrbogomips.<folder>`.
- A plugin folder must stand alone: no imports or files from outside it. `herdr_api.py` and
  `test_herdr_api.py` are vendored, byte-identical in every plugin; change one copy, then copy it to the
  others (CI compares them).
- Python standard library only, compatible with `/usr/bin/python3` (3.9): no `tomllib`, so plugin
  config is JSON in `$HERDR_PLUGIN_CONFIG_DIR/config.json`. Manifest commands start with
  `python3 -E -X utf8`: Herdr runs the first `python3` on its server's PATH (often 3.13+, not 3.9), and
  the flags keep the user's `PYTHON*` variables and locale out (`test_manifest.py` checks them).
- Talk to Herdr through `$HERDR_BIN_PATH` / `$HERDR_SOCKET_PATH`; the raw socket protocol is
  newline-delimited JSON (`herdr api schema --json` prints the schema for the installed binary).
- Hooks (`[[startup]]`, `[[events]]`) are silent on success and toast only on failure; actions toast
  their result. Not every event can be hooked: `herdr plugin link` warns about unknown names
  (`pane.updated`, `layout.updated` and `workspace.metadata_updated` cannot be hooked on 0.9.5).
  Check a new name on a throwaway server: `herdr server` with a fake `HOME` and a short relative
  `HERDR_SOCKET_PATH` (a socket path is limited to 104 bytes), then `herdr plugin link` and read `warnings`.
  `pane.agent_status_changed` can,
  and it is the only hook that follows an agent changing folder (into a worktree, say).
- `min_herdr_version` is the oldest version actually verified (`herdr status server` shows the
  running server, which can lag behind the installed binary). The whole suite targets the latest
  stable Herdr (0.9.5 today); herdr-jump keeps its minimum in `obj.minHerdrVersion`.
- Every plugin is listed in the root `README.md` table; its own README documents install, key
  binding, config and limits.
- Run tests from the plugin folder: `/usr/bin/python3 -m unittest -v`.
- Test labels and docs use neutral names (ACME, Globex, Initech, Lumon): never real customer names.

## Companions (top-level folders without a manifest, except `site/`)

- A companion works with Herdr from outside it; today only `herdr-jump/`, a Hammerspoon Spoon in Lua.
  It must never contain a `herdr-plugin.toml`: without one, the marketplace index, the plugin CI jobs and
  the `herdr-publish` helper all skip it.
- Lua code stays compatible with Lua 5.4 (Hammerspoon embeds 5.4; Homebrew `lua` can be newer), with no
  dependencies. Logic lives in pure modules (no `hs.*` at load time) with the tests; `init.lua` is glue.
- Tests: `lua herdr-jump/tests/run.lua`. The CI job `lua` runs every `*/tests/run.lua` with `lua5.4`.
- Users install with `herdr-jump/install.sh` (`curl … | sh` from GitHub, POSIX sh, no clone); its tests
  `sh herdr-jump/tests/test_install.sh` stub the system commands (`defaults`, `sleep` and `herdr`
  included, so nothing reads the real Mac) and run on `/bin/sh` and dash. The CI job `unittest` runs
  every `*/tests/test_*.sh`. Keep `shellcheck -s sh` clean. `install.sh --check` must stay read-only.
- The Spoon finds the terminal of the Herdr client from `ps` (procs.lua → terminal.lua). Only iTerm2
  and Terminal have a tab-selecting adapter; check a new one's AppleScript with `osacompile` (no
  Automation prompt) before a live jump. `hs -q -c 'return spoon.HerdrJump:diagnostics()'` shows what
  the running Spoon found.
- Sub-sessions (family.lua) rely on `herdr agent list` listing agents in pane layout order (top left
  first). On a new Herdr version, check it on a throwaway server: split panes, `herdr pane swap`, and
  the order must follow the swap (`.work/herdr-sandbox/order-probe.sh` locally).
- Listed in the root README "Companions" table. Not released by `herdr-publish`: it ships with `main`;
  an annotated tag `herdr-jump-vX.Y.Z` only when the user asks (`install.sh --ref` pins one).
- Live check: Hammerspoon loads the Spoon through `~/.hammerspoon/Spoons/HerdrJump.spoon`, a symlink to
  the main checkout (point it at a worktree to test a branch, then back); `hs -c 'hs.reload()'` reloads it
  and exits non-zero while the connection drops, which is normal (the `hs` CLI needs `require("hs.ipc")`).
  `install.sh` refuses to replace that symlink unless `--force` is passed.

## Site (`site/`)

- The GitHub Pages site (`https://mrbogomips.github.io/herdr-tools/`): Astro and Starlight on the
  MrBogomips site harness (`@mrbogomips/theme`, `@mrbogomips/components`, `@mrbogomips/seo`; site id `herdr-tools`), built
  with pnpm and published by `.github/workflows/site.yml` on pushes to `main`. Not a companion: no
  manifest and no `tests/` folder, so the plugin and companion CI loops skip it.
- Pages are MDX in `site/src/content/docs/`, English at the root, Italian under `it/` (untranslated
  pages fall back to English). Versions and the Herdr minimum come from the manifests and the Spoon
  through `<Version of=…/>` and `<MinHerdr of=…/>`, palettes from `palettes.py`, screenshots are
  imported from each folder's `docs/`: never copy them into `site/`.
- The home is `site/src/components/home/` (words in `text.ts`, in both languages); `site/README.md`
  explains its parts. It sells these tools, never Herdr, and shows only what they do.
- `site/src/scripts/herd.js` ports Space Herder's sort and colour rules for the home's playground;
  `site/test_herd.py` checks it against the Python under node. `home/queue.mjs` ports herdr-jump's list
  order; `site/test_queue.py` checks it against the Lua (needs `lua`, which that CI job lacks: run it
  locally). Change each pair together.
- A new plugin needs `site/src/content/docs/<plugin>.mdx`, an entry in `home/links.ts` with a part of the home, a row in
  `install.mdx` and a sidebar entry in `astro.config.mjs`: `site/test_site.py` fails otherwise.
- The harness's gates must pass: `pnpm build`, then `mrbogomips-seo check:browser` and
  `check:previews` (`site/README.md`). Text drawn by a script must already be in the static HTML.
- Tests: `cd site && /usr/bin/python3 -m unittest -v` (the parity test needs node). Preview with
  `cd site && pnpm install && pnpm build && pnpm preview`.

## Releasing

- A plugin reaches the Herdr marketplace (herdr.dev/plugins) by landing on `main`: the index lists every
  `herdr-plugin.toml` on the default branch and refreshes about every 30 minutes. There is no submission,
  and `herdr plugin update` hands every push to `main` to users, so `main` must always be releasable.
- Before naming a new plugin, check the index (`https://assets.herdr.dev/plugins/index.json`, which
  refuses requests without a User-Agent) for clashing names and ids: generic names such as "Workspace
  Manager" are often taken by other authors.
- Release with the `herdr-publish` skill (`.claude/skills/herdr-publish/`; `.agents/skills` is a symbolic link
  to `.claude/skills`, so there is one copy): a semver bump per plugin
  (breaking changes bump the minor while 0.x) and an annotated tag `<plugin>-vX.Y.Z` carrying the notes,
  pushed with `git push --atomic origin main <tag>`. Never push `--tags`, force, or move a pushed tag.
- Never commit a `herdr-plugin.toml` outside a top-level plugin folder, test fixtures included: the index
  would list it as a plugin.
- Commits, tags and PR bodies carry no tool attribution or trailers.

## Working documents

- Specs, drafts, eval workspaces and sandboxes go in `.work/` at the repo root, excluded locally through
  `.git/info/exclude` (not `.gitignore`); nothing there is committed.

## Herdr documentation

- Official docs: https://herdr.dev/docs/ (human-facing HTML).
- For agents, start from the LLM index https://herdr.dev/llms.txt: one line per page, linking raw sources
  pinned to the current stable release. Open only the pages the task needs; for plugin work these are
  Plugins, Socket API, CLI reference and Marketplace. Don't follow `/docs/` links found inside a page.
- Bundles: `llms-small.txt` (abridged), `llms-full.txt` (complete, ~340 KB), `llms-preview.txt` (preview
  channel only), all under https://herdr.dev/. The config reference is a large JSON file: filter it by
  key with `jq` (as `llms.txt` shows) instead of loading it whole.
- The docs follow the latest stable release, which can be newer than `min_herdr_version`: check a
  feature against the version you target (`herdr api schema --json`).

## Git / PR Working Policy
- Worktree usage: enabled (features and multi-file work, merged through a PR)
- Trivial work (doc tweaks, typos, single-line fixes): commit directly to main and push
- Worktree location: in-repo, Claude Code default (.claude/worktrees/<branch>/)
- Base branch: main
- Recorded on: 2026-10-14
