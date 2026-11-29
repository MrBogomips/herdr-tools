// herd.js, the browser port of Space Herder's sort and colour rules, loaded at build time so the
// demo and the playground render their first state into the static HTML with the same code the
// browser runs afterwards.
import { createRequire } from "node:module";
import { join } from "node:path";

export interface Space {
  id: string;
  label: string;
  number: number;
  parent: string | null;
}

interface Herd {
  splitLabel(label: string): { group: "home" | "head" | "default" | "bottom" };
  planOrder(spaces: Space[]): string[];
  deriveKey(label: string): string;
  colourSpaces(spaces: Space[], colours: string[], assign: "hash" | "sticky"): Promise<Record<string, number>>;
  parseSpaces(text: string): Space[];
}

const require = createRequire(import.meta.url);

export const herd = require(join(process.cwd(), "src", "scripts", "herd.js")) as Herd;
