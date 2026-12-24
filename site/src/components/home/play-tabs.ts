// The agent moves, and the tab takes the name of its new place.
import { all, one } from "@mrbogomips/components/line/dom";
import { travel } from "@mrbogomips/components/line/travel";

const TRAVEL_MS = 800;

export function initTabs(host: HTMLElement): void {
  const moves = all<HTMLButtonElement>("[data-move]", host);
  const panels = all("[data-names-of]", host);
  const formats = all<HTMLButtonElement>("[data-format]", host);
  const tab = one("[data-tab]", host)!;
  const dot = one("[data-dot]", host)!;
  const [way, main] = [one<SVGPathElement>("[data-way]", host)!, one<SVGPathElement>("[data-main]", host)!];
  const at = [0, main.getTotalLength(), way.getTotalLength()];
  let place = 0;
  let format = formats.find((button) => button.getAttribute("aria-pressed") === "true")!.dataset.format!;

  const name = (): void => {
    const chosen = panels[place]!.querySelector<HTMLElement>(`[data-format="${format}"]`)!;
    tab.textContent = chosen.dataset.name!;
  };

  moves.forEach((button, i) => button.addEventListener("click", () => {
    if (i === place) return;
    const from = at[place]!;
    place = i;
    for (const other of moves) other.setAttribute("aria-pressed", String(other === button));
    panels.forEach((panel, p) => panel.classList.toggle("is-on", p === place));
    travel(dot, way, from, at[place]!, TRAVEL_MS, name);
  }));
  for (const button of formats) {
    button.addEventListener("click", () => {
      format = button.dataset.format!;
      for (const other of formats) other.setAttribute("aria-pressed", String(other.dataset.format === format));
      name();
    });
  }
}
