// The addresses the home leads to, and the commands it gives.
import type { Lang } from "./text";

const BASE = "/herdr-tools/";
export const PLUGINS = "MrBogomips/herdr-tools";

/** A page of the site, in the page's language. */
export const pageOf = (lang: Lang, path: string): string => `${BASE}${lang === "it" ? "it/" : ""}${path}`;

export interface Tool {
  /** The folder of the tool, and its page. */
  readonly id: string;
  readonly name: string;
  readonly command: string;
  readonly mac: boolean;
}

export const TOOLS: readonly Tool[] = [
  { id: "herdr-jump", name: "herdr-jump", command: `curl -fsSL https://raw.githubusercontent.com/${PLUGINS}/main/herdr-jump/install.sh | sh`, mac: true },
  { id: "space-herder", name: "Space Herder", command: `herdr plugin install ${PLUGINS}/space-herder`, mac: false },
  { id: "auto-tab-name", name: "auto-tab-name", command: `herdr plugin install ${PLUGINS}/auto-tab-name`, mac: false },
];
