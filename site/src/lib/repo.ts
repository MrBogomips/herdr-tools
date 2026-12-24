// Facts the pages show that the repository already holds: plugin versions and the Herdr they
// need come from each herdr-plugin.toml, herdr-jump's from its Spoon, and the palettes from
// space-herder/palettes.py. Read at build time, so the site never keeps a second copy; a missing
// file or field fails the build and names it.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

/** The repository root: the site is built from `site/`. */
export const REPO = resolve(process.cwd(), "..");
const SPOON = join(REPO, "herdr-jump", "HerdrJump.spoon", "init.lua");
const HERDR_JUMP = "herdr-jump";

function read(path: string): string {
  try {
    return readFileSync(path, "utf8");
  } catch (err) {
    throw new Error(`${path}: ${(err as Error).message}`);
  }
}

function field(path: string, pattern: RegExp, name: string): string {
  const found = read(path).match(pattern);
  if (!found?.[1]) throw new Error(`${path}: no ${name}`);
  return found[1];
}

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function manifestField(plugin: string, name: string): string {
  const path = join(REPO, plugin, "herdr-plugin.toml");
  return field(path, new RegExp(`^${escape(name)}\\s*=\\s*"([^"]*)"`, "m"), `${name} field`);
}

function spoonField(name: string): string {
  return field(SPOON, new RegExp(`^obj\\.${escape(name)}\\s*=\\s*"([^"]+)"`, "m"), `obj.${name}`);
}

/** The top-level folders that hold a plugin manifest, sorted. */
export function pluginNames(): string[] {
  return readdirSync(REPO, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(REPO, entry.name, "herdr-plugin.toml")))
    .map((entry) => entry.name)
    .sort();
}

function known(tool: string): void {
  if (tool !== HERDR_JUMP && !pluginNames().includes(tool)) throw new Error(`unknown tool "${tool}"`);
}

/** A plugin's version, or herdr-jump's. */
export function version(tool: string): string {
  known(tool);
  return tool === HERDR_JUMP ? spoonField("version") : manifestField(tool, "version");
}

/** The oldest Herdr a plugin or herdr-jump is verified with. */
export function minHerdr(tool: string): string {
  known(tool);
  return tool === HERDR_JUMP ? spoonField("minHerdrVersion") : manifestField(tool, "min_herdr_version");
}

const parts = (v: string): number[] => v.split(".").map((part) => Number.parseInt(part, 10));

function compare(a: string, b: string): number {
  const [pa, pb] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** The Herdr the whole suite needs: the highest minimum of the plugins and herdr-jump. */
export function suiteMinHerdr(): string {
  return [...pluginNames(), HERDR_JUMP].map(minHerdr).sort(compare).at(-1) as string;
}

const PALETTES_SCRIPT = [
  "import json, sys",
  "sys.path.insert(0, sys.argv[1])",
  "from palettes import PRESETS",
  "print(json.dumps({name: list(colours) for name, colours in sorted(PRESETS.items())}))",
].join("\n");

let palettes: Record<string, string[]> | undefined;

/** Space Herder's preset palettes, read from its palettes.py by Python itself. */
export function presetPalettes(): Record<string, string[]> {
  if (!palettes) {
    const folder = join(REPO, "space-herder");
    try {
      const out = execFileSync("python3", ["-E", "-c", PALETTES_SCRIPT, folder], { encoding: "utf8" });
      palettes = JSON.parse(out) as Record<string, string[]>;
    } catch (err) {
      throw new Error(`${folder}/palettes.py: cannot be read with python3: ${(err as Error).message}`);
    }
  }
  return palettes;
}

/** A folder an agent works in, for auto-tab-name: `main` is the path of the repository a linked worktree belongs to. */
export interface TabPlace {
  readonly folder: string;
  readonly repository: string;
  readonly root: string;
  readonly branch: string;
}

const TAB_NAMES_SCRIPT = [
  "import json, sys",
  "sys.path.insert(0, sys.argv[1])",
  "from pathlib import Path",
  "from config import Config, FORMATS",
  "from gitinfo import RepoInfo",
  "from naming import tab_label",
  "home = '/home/ada'",
  "def names(p):",
  "    repo = RepoInfo(p['repository'], Path(home + p['root'][1:]), p['branch'])",
  "    return {f: tab_label(home + p['folder'][1:], Config(format=f), home, lambda _: repo) for f in FORMATS}",
  "print(json.dumps([names(p) for p in json.loads(sys.argv[2])]))",
].join("\n");

/** The name auto-tab-name's own naming.py gives each place, in every format, with the default settings. */
export function tabNames(places: readonly TabPlace[]): Record<string, string>[] {
  const folder = join(REPO, "auto-tab-name");
  try {
    const out = execFileSync("python3", ["-E", "-c", TAB_NAMES_SCRIPT, folder, JSON.stringify(places)], { encoding: "utf8" });
    return JSON.parse(out) as Record<string, string>[];
  } catch (err) {
    throw new Error(`${folder}/naming.py: cannot be run with python3: ${(err as Error).message}`);
  }
}
