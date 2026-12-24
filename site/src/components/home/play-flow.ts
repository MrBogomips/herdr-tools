// The opening at work: a second is a minute. Agents stop and wait, the list keeps its order, and the dot goes to the one that
// is chosen. The scene plays by itself, goes on from what the reader does, and stops when it is paused or out of sight.
import { all, one } from "@mrbogomips/components/line/dom";
import { ease } from "@mrbogomips/components/line/travel";
import { AGENTS, clockOf, crossing, linesOf, PLACES, SHAPES, since, waits, type Agent, type ShapeName } from "./flow";
import { ago, rank } from "./queue.mjs";
import type { HomeText } from "./text";

type Words = Pick<HomeText["opening"], "count" | "says" | "pause" | "play">;

const TRAVEL_MS = 900;
/** From the arrival at a blocked agent to its answer, and from the sight of a finished one to its next task. */
const ANSWER_MS = 1300;
const NEXT_MS = 1100;
/** The scene goes to the first agent every so often, and leaves the reader alone for a while after each action. */
const EVERY_MS = 6500;
const REST_MS = 15000;
/** How fast a line moves to another place in the list. */
const SETTLE_MS = 120;
/** How long an agent works before it stops, in minutes; they take turns. */
const TASKS = [24, 33, 19, 41, 28, 37, 22];
/** A long frame, after the page was hidden, counts for this much at most. */
const FRAME_MS = 100;

interface Visit {
  readonly to: number;
  readonly started: number;
  readonly asked: boolean;
  phase: "going" | "there";
}

export function initFlow(host: HTMLElement): void {
  const words = JSON.parse(host.dataset.words!) as Words;
  const agents = AGENTS();
  const drawings = all<SVGSVGElement>("svg[data-shape]", host).map((svg) => ({
    svg,
    shape: SHAPES[svg.dataset.shape as ShapeName],
    solid: all("[data-solid]", svg),
    dotted: all("[data-dotted]", svg),
    link: all("[data-link]", svg),
    way: one<SVGPathElement>("[data-way]", svg)!,
    dot: one("[data-dot]", svg)!,
  }));
  const places = all<HTMLButtonElement>("[data-place]", host);
  const go = one<HTMLButtonElement>("[data-go]", host)!;
  const pause = one<HTMLButtonElement>("[data-pause]", host)!;
  const says = one("[data-says]", host)!;
  const orders = all<HTMLButtonElement>("[data-order]", host);

  let now = 0; // minutes
  let clock = 0; // milliseconds of the scene, which also run while a visit ends in a paused scene
  let changes = Math.max(...agents.map(({ change }) => change));
  let tasks = 0;
  let order = "fifo";
  let queue: Agent[] = [];
  let at = 4; // the line the dot is on
  let visit: Visit | undefined;
  let wanted: { to: number; asked: boolean } | undefined;
  let nextVisit = 3500;
  let paused = false;
  let seen = false;
  let frame = 0;
  let last = 0;
  /** Where each line stands in the list, which it reaches little by little. */
  const standing = new Map<Agent, number>();

  /* ---------- what happens to the agents ---------- */
  const turn = (agent: Agent, status: Agent["status"]): void => {
    agent.status = status;
    agent.change = ++changes;
  };
  const line = (): void => {
    queue = rank(agents.filter(waits), order);
  };
  const stop = (agent: Agent): void => {
    turn(agent, agent.next);
    agent.next = agent.next === "done" ? "blocked" : "done";
    agent.stretches.push({ work: false, from: now });
  };
  const work = (agent: Agent): void => {
    turn(agent, "work");
    agent.until = now + TASKS[tasks++ % TASKS.length]!;
    agent.stretches.push({ work: true, from: now });
    if (agent.stretches.length > 12) agent.stretches.shift();
  };
  const tell = (what: keyof Words["says"], agent: Agent, asked: boolean): void => {
    says.setAttribute("aria-live", asked ? "polite" : "off");
    says.textContent = words.says[what].replace("{agent}", agent.title);
  };

  /* ---------- the list ---------- */
  const write = (element: HTMLElement, text: string): void => {
    if (element.textContent !== text) element.textContent = text;
  };
  const list = (): void => {
    places.forEach((button, k) => {
      const agent = queue[k];
      if (!agent && button === document.activeElement) go.focus({ preventScroll: true });
      button.hidden = !agent;
      button.classList.toggle("is-taken", !!agent && !!visit && agents[visit.to] === agent);
      if (!agent) return;
      write(one("[data-title]", button)!, agent.title);
      write(one("[data-when]", button)!, `${agent.status} ${ago(now - since(agent))} · ${clockOf(since(agent))}`);
    });
    const n = queue.length;
    write(one("[data-number]", host)!, String(n));
    write(one("[data-count]", host)!, words.count[Math.min(n, 2)]!);
    one("[data-icon]", host)!.classList.toggle("is-quiet", n === 0);
    go.setAttribute("aria-disabled", String(n === 0));
  };

  /* ---------- the drawing ---------- */
  const draw = (passed: number): void => {
    for (const agent of agents) {
      const place = queue.indexOf(agent);
      if (place < 0) standing.delete(agent);
      else {
        const from = standing.get(agent) ?? place;
        const step = from + (place - from) * Math.min(1, passed / SETTLE_MS);
        standing.set(agent, Math.abs(place - step) < 0.01 ? place : step);
      }
    }
    for (const { svg, shape, solid, dotted, link, way, dot } of drawings) {
      if (!svg.getBoundingClientRect().width) continue;
      agents.forEach((agent, i) => {
        const lines = linesOf(shape, agent, i, now, standing.get(agent));
        solid[i]!.setAttribute("d", lines.solid);
        dotted[i]!.setAttribute("d", lines.dotted);
        link[i]!.setAttribute("d", lines.link);
      });
      let point = { x: shape.now, y: shape.line(at) };
      if (visit?.phase === "going" && visit.to !== at) {
        way.setAttribute("d", crossing(shape, at, visit.to));
        point = way.getPointAtLength(way.getTotalLength() * ease(Math.min(1, (clock - visit.started) / TRAVEL_MS)));
      }
      dot.setAttribute("cx", String(point.x));
      dot.setAttribute("cy", String(point.y));
    }
  };

  /* ---------- the visits ---------- */
  const start = (to: number, asked: boolean): void => {
    visit = { to, asked, started: clock, phase: "going" };
  };
  const follow = (): void => {
    if (!visit) return;
    const agent = agents[visit.to]!;
    const passed = clock - visit.started;
    if (visit.phase === "going") {
      if (passed < TRAVEL_MS && visit.to !== at) return;
      at = visit.to;
      visit = { ...visit, phase: "there", started: clock };
      if (agent.status === "done") {
        turn(agent, "seen");
        tell("seen", agent, visit.asked);
      } else if (agent.status === "blocked") tell("asks", agent, visit.asked);
      return;
    }
    if (!wanted && passed < (agent.status === "blocked" ? ANSWER_MS : NEXT_MS)) return;
    if (agent.status === "blocked") tell("answered", agent, visit.asked);
    if (agent.status !== "work") work(agent);
    visit = undefined;
    nextVisit = Math.max(nextVisit, clock + EVERY_MS);
    if (wanted && waits(agents[wanted.to]!)) start(wanted.to, wanted.asked);
    wanted = undefined;
  };
  const ask = (agent: Agent | undefined): void => {
    if (!agent) return;
    nextVisit = clock + REST_MS;
    const to = agents.indexOf(agent);
    if (visit) wanted = visit.to === to ? undefined : { to, asked: true };
    else start(to, true);
    wake();
  };

  /* ---------- the time ---------- */
  const tick = (time: number): void => {
    const passed = Math.min(FRAME_MS, time - last);
    last = time;
    clock += passed;
    if (!paused) {
      now += passed / 1000;
      for (const agent of agents) {
        if (agent.status !== "work" || now < agent.until) continue;
        if (agents.filter(waits).length < PLACES) stop(agent);
        else agent.until = now + 2;
      }
      if (!visit && clock >= nextVisit && queue.length > 1) start(agents.indexOf(queue[0]!), false);
    }
    follow();
    line();
    list();
    draw(passed);
    frame = seen && (!paused || visit) ? requestAnimationFrame(tick) : 0;
  };
  const wake = (): void => {
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  places.forEach((button, k) => button.addEventListener("click", () => ask(queue[k])));
  go.addEventListener("click", () => ask(queue[0]));
  for (const button of orders) {
    button.addEventListener("click", () => {
      order = button.dataset.order!;
      for (const other of orders) other.setAttribute("aria-pressed", String(other === button));
      nextVisit = clock + REST_MS;
      standing.forEach((_, agent) => standing.set(agent, queue.indexOf(agent)));
      line();
      wake();
    });
  }
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.classList.toggle("is-paused", paused);
    pause.setAttribute("aria-label", paused ? words.play : words.pause);
    wake();
  });

  line();
  new IntersectionObserver((entries) => {
    seen = entries.at(-1)!.isIntersecting;
    wake();
  }, { threshold: 0.1 }).observe(host);
}
