// Space Herder at work on the reader's names, with its own rules (herd.js, checked against the plugin by test_herd.py).
import { all, one } from "@mrbogomips/components/line/dom";
import { animate, travel } from "@mrbogomips/components/line/travel";
import Herd from "../../scripts/herd.js";
import { drawingHeight, MOST, weave, type WeaveShape } from "./weave";

interface Space {
  readonly id: string;
  readonly label: string;
  readonly parent: string | null;
}

const MAX_SPACES = 100;
const DEBOUNCE_MS = 140;
const DRAW_MS = 800;
const TRAVEL_MS = 900;
const FEWEST_ROWS = 3;

export function initSpaces(host: HTMLElement): void {
  const section = host.closest<HTMLElement>("section")!;
  const palettes = JSON.parse(host.dataset.palettes!) as Record<string, string[]>;
  const names = one<HTMLTextAreaElement>("[data-names]", host)!;
  const palette = one<HTMLSelectElement>("[data-palette]", section)!;
  const assigns = all<HTMLButtonElement>("[data-assign]", section);
  const list = one("[data-rows]", host)!;
  const config = one("[data-config]", section)!;
  const drawings = all<SVGSVGElement>("[data-weave]", host);

  let run = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let assign = "sticky";
  let marked = all(".thread", drawings[0]).findIndex((thread) => thread.classList.contains("thread--mine"));
  /** The customers in the order they were met: sticky colours are given in it and then remembered, as the plugin does. */
  const met: string[] = [];

  const keyOf = (space: Space, spaces: readonly Space[]): string =>
    Herd.deriveKey((spaces.find(({ id }) => id === space.parent) ?? space).label);

  const rowOf = ({ label, parent }: Space, colour: string): HTMLLIElement => {
    const row = document.createElement("li");
    row.textContent = label;
    row.style.color = colour;
    row.classList.toggle("is-child", parent !== null);
    return row;
  };

  /** The lines draw themselves, then the dot goes from the marked name to its place. */
  const show = (svg: SVGSVGElement): void => {
    const threads = all<SVGPathElement>(".thread", svg);
    const dot = one("[data-dot]", svg)!;
    dot.setAttribute("hidden", "");
    animate(DRAW_MS, (share) => svg.style.setProperty("--shown", String(share)), () => {
      const mine = threads[marked];
      if (!mine?.isConnected) return;
      dot.removeAttribute("hidden");
      travel(dot, mine, 0, mine.getTotalLength(), TRAVEL_MS);
    });
  };

  const join = (lines: readonly number[], places: readonly number[], rows: number): void => {
    const joined = rows <= MOST && places.length > 0;
    host.classList.toggle("is-apart", !joined);
    for (const svg of drawings) {
      const shape = svg.dataset.weave as WeaveShape;
      const height = drawingHeight(shape, rows);
      all(".thread", svg).forEach((thread) => thread.remove());
      if (!joined) continue;
      svg.setAttribute("viewBox", `0 0 ${svg.viewBox.baseVal.width} ${height}`);
      svg.style.height = `${height / 16}rem`;
      const dot = one("[data-dot]", svg)!;
      weave(shape, lines, places, rows).forEach((d, i) => {
        const thread = document.createElementNS("http://www.w3.org/2000/svg", "path");
        thread.setAttribute("class", `ln thread${i === marked ? " thread--mine" : ""}`);
        thread.setAttribute("pathLength", "1");
        thread.setAttribute("d", d);
        dot.before(thread);
      });
      if (svg.getBoundingClientRect().width) show(svg);
    }
  };

  const update = async (): Promise<void> => {
    const mine = ++run;
    const typed = names.value.split(/\r?\n/);
    const spaces = (Herd.parseSpaces(names.value) as Space[]).slice(0, MAX_SPACES);
    const keys = new Map(spaces.map((space) => [space.id, keyOf(space, spaces)]));
    for (const key of keys.values()) if (!met.includes(key)) met.push(key);
    const byMeeting = [...spaces].sort((a, b) => met.indexOf(keys.get(a.id)!) - met.indexOf(keys.get(b.id)!));
    const colours = palettes[palette.value]!;
    const indices = (await Herd.colourSpaces(byMeeting, colours, assign)) as Record<string, number>;
    if (mine !== run) return; // a newer edit is on its way
    const order = Herd.planOrder(spaces) as string[];
    list.replaceChildren(...order.map((id) => rowOf(spaces.find((space) => space.id === id)!, colours[indices[id]!]!)));
    config.textContent = JSON.stringify({ auto_sort: "both", palette: palette.value, assign }, null, 2);
    const lines = typed.flatMap((line, i) => (line.trim() ? [i] : [])).slice(0, MAX_SPACES);
    const rows = Math.max(FEWEST_ROWS, typed.length);
    names.rows = Math.min(MOST, rows);
    join(lines, spaces.map(({ id }) => order.indexOf(id)), rows);
  };

  const markCaret = (): void => {
    const before = names.value.slice(0, names.selectionStart).split(/\r?\n/);
    marked = before.filter((line, i) => i === before.length - 1 || line.trim()).length - 1;
  };

  /** A space goes with its worktrees. */
  const shuffle = (): void => {
    const groups: string[][] = [];
    for (const line of names.value.split(/\r?\n/).filter((text) => text.trim())) {
      if (/^\s/.test(line) && groups.length) groups.at(-1)!.push(line);
      else groups.push([line]);
    }
    const label = names.value.split(/\r?\n/).filter((text) => text.trim())[marked];
    for (let i = groups.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [groups[i], groups[j]] = [groups[j]!, groups[i]!];
    }
    names.value = groups.flat().join("\n");
    marked = Math.max(0, groups.flat().indexOf(label ?? ""));
    void update();
  };

  names.addEventListener("input", () => {
    markCaret();
    clearTimeout(timer);
    timer = setTimeout(() => void update(), DEBOUNCE_MS);
  });
  // The page is served with these two off: without this script they would do nothing.
  for (const control of [palette, ...assigns]) control.disabled = false;
  palette.addEventListener("change", () => void update());
  for (const button of assigns) {
    button.addEventListener("click", () => {
      assign = button.dataset.assign!;
      for (const other of assigns) other.setAttribute("aria-pressed", String(other === button));
      void update();
    });
  }
  one("[data-shuffle]", host)!.addEventListener("click", shuffle);
  for (const key of (Herd.parseSpaces(names.defaultValue) as Space[]).map((space, _, spaces) => keyOf(space, spaces))) if (!met.includes(key)) met.push(key);
  // The build drew the first names; draw again if the browser restored others.
  if (names.value !== names.defaultValue || !palette.selectedOptions[0]?.defaultSelected) void update();

  const arrival = new IntersectionObserver((entries) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    arrival.disconnect();
    drawings.filter((svg) => svg.getBoundingClientRect().width).forEach(show);
  }, { threshold: 0.4 });
  arrival.observe(list);
}
