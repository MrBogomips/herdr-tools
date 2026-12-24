// The lines that join the names, in the order they were typed, to their places in the sorted sidebar. The rows of the two
// lists are as high as each other; the sidebar's stand half a row lower, so that no two lines run over one another.
import { route } from "@mrbogomips/components/line/drawing";

/** In pixels of a 16-pixel rem, like the style sheet. */
export const ROW = 28;
const PAD = 12;
const FIRST = PAD + ROW / 2;
/** More rows than this are not joined. */
export const MOST = 16;
/** Between the two lists, one above the other. */
const BETWEEN = 72;

export type WeaveShape = "side" | "tall";
export const WIDTH: Record<WeaveShape, number> = { side: 176, tall: 76 };

/** How high a box of so many rows is. */
export const heightOf = (rows: number): number => 2 * PAD + ROW * rows;
export const drawingHeight = (shape: WeaveShape, rows: number): number =>
  shape === "side" ? heightOf(rows) + ROW / 2 : 2 * heightOf(rows) + BETWEEN + ROW / 2;

/** From the row of each name to its row in the sidebar: `places[i]` is where the i-th name goes, `lines[i]` where it was typed. */
export function weave(shape: WeaveShape, lines: readonly number[], places: readonly number[], rows: number): string[] {
  const n = places.length;
  const top = shape === "side" ? 0 : heightOf(rows) + BETWEEN;
  const from = (i: number): number => FIRST + ROW * lines[i]!;
  const to = (i: number): number => top + FIRST + ROW / 2 + ROW * places[i]!;
  if (shape === "tall") {
    const step = Math.min(6, 58 / n);
    return places.map((place, i) => route([[2, from(i)], [14 + step * place, from(i)], [14 + step * place, to(i)], [12, to(i)]], 6));
  }
  // Lines that go down take the rails from right to left, lines that go up from left to right.
  const rail = places.map((place, i) => ({ i, at: place > i ? n - 1 - i : i })).sort((a, b) => a.at - b.at || a.i - b.i);
  const x = new Map(rail.map(({ i }, r) => [i, 24 + ((WIDTH.side - 48) * r) / Math.max(1, n - 1)]));
  return places.map((_, i) => route([[2, from(i)], [x.get(i)!, from(i)], [x.get(i)!, to(i)], [WIDTH.side - 12, to(i)]], 8));
}
