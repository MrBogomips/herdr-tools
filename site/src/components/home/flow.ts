// The agents of the opening as lines: what each one did, up to now. A stretch at work is solid; a stretch spent waiting,
// when nothing was done, is dotted. The dotted end of an agent that waits runs on into its place in herdr-jump's list.
// The build draws the first moment with these functions, and the page goes on from there with the same ones.
import { route, type Point } from "@mrbogomips/components/line/drawing";
import type { Wait } from "./queue.mjs";

/** `seen` is a finished agent the reader has looked at: it waits no longer, and its next task has not begun. */
export type State = "work" | "seen" | Wait;

export interface Stretch {
  readonly work: boolean;
  /** Minutes from the first moment; it lasts until the next one begins. */
  readonly from: number;
}

export interface Agent {
  readonly title: string;
  status: State;
  /** Herdr's counter of state changes, which orders the queue. */
  change: number;
  /** The last one goes on. */
  stretches: Stretch[];
  /** When it stops next, while it works. */
  until: number;
  /** How it stopped or will: the ways take turns. */
  next: Wait;
}

/** How many places the list shows. */
export const PLACES = 4;
/** The clock of the scene at its first moment, in minutes from midnight. */
export const CLOCK = 10 * 60 + 47;

/** Lengths going back in time from the first moment, the present one first, turn and turn about. */
const past = (first: "work" | "wait", lengths: readonly number[]): Stretch[] => {
  let at = 0;
  let work = first === "work";
  const stretches = lengths.map((length) => {
    at -= length;
    const stretch = { work, from: at };
    work = !work;
    return stretch;
  });
  return stretches.reverse();
};

export const AGENTS = (): Agent[] => [
  { title: "ACME-API-Fix-Auth", status: "blocked", change: 21, stretches: past("wait", [12, 31, 9, 60, 6, 170]), until: 0, next: "done" },
  { title: "GLOBEX-ETL-Loader", status: "work", change: 19, stretches: past("work", [17, 8, 44, 14, 190]), until: 9, next: "done" },
  { title: "INITECH-CRM-Import", status: "blocked", change: 25, stretches: past("wait", [3, 52, 11, 38, 7, 170]), until: 0, next: "done" },
  { title: "LUMON-WEB-Checkout", status: "done", change: 17, stretches: past("wait", [25, 19, 5, 73, 160]), until: 0, next: "blocked" },
  { title: "GLOBEX-DOCS-Guide", status: "work", change: 11, stretches: past("work", [46, 10, 27, 16, 180]), until: 3, next: "blocked" },
  { title: "ACME-WEB-Release", status: "work", change: 23, stretches: past("work", [6, 13, 58, 4, 200]), until: 21, next: "done" },
];
const LINES = 6;

export const waits = (agent: Agent): agent is Agent & { status: Wait } => agent.status === "blocked" || agent.status === "done";
export const since = (agent: Agent): number => agent.stretches.at(-1)!.from;

/* ---------- where things stand: the right end of the drawing is 0, and it is never scaled ---------- */

export interface Shape {
  readonly height: number;
  /** Units for a minute. */
  readonly minute: number;
  readonly weight: number;
  readonly dot: number;
  readonly radius: number;
  /** Where the present is, and where the dot changes line. */
  readonly now: number;
  readonly bus: number;
  /** Where a line that waits ends, at its place in the list. */
  readonly end: number;
  readonly line: (index: number) => number;
  /** Down which rail it goes to its place, and how high the place is. */
  readonly rail: (place: number) => number;
  readonly place: (place: number) => number;
}

/** The list beside the lines, and the list below them. The style sheets lay the names and the places out on the same numbers. */
export const SHAPES = {
  side: { height: 468, minute: 11, weight: 10, dot: 13, radius: 14, now: -208, bus: -182, end: -6, line: (i) => 56 + 72 * i, rail: (k) => -152 + 36 * k, place: (k) => 92 + 72 * k },
  tall: { height: 60 * LINES + 72 + 72 * PLACES, minute: 7, weight: 7, dot: 10, radius: 8, now: -88, bus: -74, end: -86, line: (i) => 44 + 60 * i, rail: (k) => -59 + 15 * k, place: (k) => 60 * LINES + 72 + 36 + 72 * k },
} as const satisfies Record<string, Shape>;
export type ShapeName = keyof typeof SHAPES;

/** The drawing is wider than any screen, and what does not fit is cut at the left. */
export const FAR = 3000;

export interface Lines {
  readonly solid: string;
  readonly dotted: string;
  readonly link: string;
}

/** The way from the present to a place in the list. A place may lie between two, while the list changes. */
const wayTo = (shape: Shape, index: number, place: number): Point[] =>
  [[shape.rail(place), shape.line(index)], [shape.rail(place), shape.place(place)], [shape.end, shape.place(place)]];

/** The three paths of an agent at a moment. */
export function linesOf(shape: Shape, agent: Agent, index: number, now: number, place: number | undefined): Lines {
  const y = shape.line(index);
  const x = (minutes: number): number => Math.max(-FAR, shape.now - (now - minutes) * shape.minute);
  const parts = { work: "", wait: "" };
  let link = "";
  agent.stretches.forEach(({ work, from }, i) => {
    const next = agent.stretches[i + 1];
    const [start, end] = [x(from), x(next ? next.from : now)];
    if (!next && place !== undefined) link = route([[start, y], ...wayTo(shape, index, place)], shape.radius);
    else if (end > start) parts[work ? "work" : "wait"] += `M${start.toFixed(1)} ${y}H${end.toFixed(1)}`;
  });
  return { solid: parts.work, dotted: parts.wait, link };
}

/** The way of the dot from one line to another. */
export const crossing = (shape: Shape, from: number, to: number): string =>
  route([[shape.now, shape.line(from)], [shape.bus, shape.line(from)], [shape.bus, shape.line(to)], [shape.now, shape.line(to)]], shape.radius);

export const clockOf = (minutes: number): string => {
  const at = Math.floor(CLOCK + minutes);
  const two = (n: number): string => String(n).padStart(2, "0");
  return `${two(Math.floor(at / 60) % 24)}:${two(at % 60)}`;
};
