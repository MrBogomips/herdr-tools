/* demo.js: the home page's session mock. A space named after its folder is renamed
   "Initech - billing +": it takes Initech's colour as you type, joins the head group on Enter
   and slides into place; then an agent blocks and herdr-jump's count goes up. It loops while it
   is on screen; with reduced motion it keeps the end state the page was built with. Sorting and
   colours come from herd.js, the same rules as Space Herder.

   The mock is decorative (aria-hidden, described by its figure's label): every text it shows sits
   in a data-text attribute that CSS draws, so the page's text is the same with and without
   JavaScript. Demo.astro renders the end state; this script must keep its markup. */
(function () {
  "use strict";

  const root = document.getElementById("demo");
  if (!root || !window.Herd) return;

  const ROW_HEIGHT = 24;
  // Palettes whose sticky colours keep the demo's five customers clearly apart; one per loop.
  const PALETTES = JSON.parse(root.dataset.palettes);
  const DEMO_PALETTES = Object.keys(PALETTES);
  const START = JSON.parse(root.dataset.start);
  const TEXT = JSON.parse(root.dataset.strings);
  const LANG = root.dataset.lang;
  const NEW_NAME = "Initech - billing +";
  const FOLDER_NAME = "initech-billing";
  const WAITING = ["blocked", "done"];
  const GLYPHS = { blocked: "●", working: "●", done: "●", idle: "○", none: "·" };

  const rowsHost = root.querySelector("[data-rows]");
  const dialog = root.querySelector("[data-dialog]");
  const nameField = root.querySelector("[data-name]");
  const groupField = root.querySelector("[data-group]");
  const coloursField = root.querySelector("[data-colours]");
  const landsField = root.querySelector("[data-lands]");
  const note = root.querySelector("[data-note]");
  const jump = root.querySelector("[data-jump]");
  const count = root.querySelector("[data-count]");
  const paletteLabel = root.querySelector("[data-palette]");
  const pauseButton = root.querySelector("[data-pause]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let visible = false;
  let paused = false;
  let palette = PALETTES[DEMO_PALETTES[0]];
  let waiters = [];

  const say = (element, text) => {
    element.dataset.text = text;
  };

  function freshSpaces() {
    let parent = null;
    return START.map((space, index) => {
      const id = String(index + 1);
      const entry = { id, label: space.label, number: index + 1, parent: space.child ? parent : null, state: space.state, focus: !!space.focus };
      if (!space.child) parent = id;
      return entry;
    });
  }

  // Keep in step with ordinal() in src/lib/strings.ts.
  function ordinal(n) {
    if (LANG === "it") return n + "º";
    const suffix = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
    return n + suffix;
  }

  function rowFor(space) {
    let row = rowsHost.querySelector('[data-id="' + space.id + '"]');
    if (!row) {
      row = document.createElement("div");
      row.className = "srow";
      row.dataset.id = space.id;
      row.innerHTML = '<span class="dot"></span><span class="bar"></span><span class="name"></span>';
      rowsHost.appendChild(row);
    }
    return row;
  }

  // Draws the spaces in `order` (ids), each in its palette colour.
  function draw(spaces, order, colours) {
    const byId = new Map(spaces.map((space) => [space.id, space]));
    rowsHost.style.height = spaces.length * ROW_HEIGHT + "px";
    order.forEach((id, index) => {
      const space = byId.get(id);
      const row = rowFor(space);
      row.style.transform = "translateY(" + index * ROW_HEIGHT + "px)";
      row.style.color = palette[colours[id]];
      row.classList.toggle("child", !!space.parent);
      row.classList.toggle("focus", space.focus);
      const dot = row.querySelector(".dot");
      say(dot, GLYPHS[space.state]);
      dot.dataset.state = space.state;
      say(row.querySelector(".name"), space.label);
    });
    say(count, String(spaces.filter((space) => WAITING.includes(space.state)).length));
  }

  function sidebarOrder(spaces) {
    return spaces.map((space) => space.id); // as Herdr shows them until the sort runs
  }

  async function paint(spaces, order) {
    draw(spaces, order || sidebarOrder(spaces), await window.Herd.colourSpaces(spaces, palette, "sticky"));
  }

  function renderSwatches(chosen) {
    coloursField.textContent = "";
    for (let i = 0; i < palette.length; i++) {
      const sw = document.createElement("span");
      sw.className = "sw" + (i === chosen ? " on" : "");
      sw.style.background = palette[i];
      coloursField.appendChild(sw);
    }
  }

  async function preview(spaces, focused, typed) {
    focused.label = typed || FOLDER_NAME;
    const colours = await window.Herd.colourSpaces(spaces, palette, "sticky");
    const group = window.Herd.splitLabel(focused.label).group;
    say(nameField.firstElementChild, typed);
    groupField.querySelectorAll("[data-g]").forEach((item) => item.classList.toggle("on", item.dataset.g === group));
    renderSwatches(colours[focused.id]);
    const place = window.Herd.planOrder(spaces).indexOf(focused.id) + 1;
    say(landsField, TEXT.lands.replace("{n}", ordinal(place)).replace("{total}", String(spaces.length)));
    draw(spaces, sidebarOrder(spaces), colours);
  }

  function usePalette(name) {
    palette = PALETTES[name];
    say(paletteLabel, name);
  }

  function setVisible(isVisible) {
    visible = isVisible;
    if (visible && !document.hidden && !paused) {
      waiters.forEach((resolve) => resolve());
      waiters = [];
    }
  }

  // Waits `ms`, then for as long as the mock is off screen, the tab hidden or the visitor paused it.
  async function sleep(ms) {
    await new Promise((resolve) => setTimeout(resolve, ms));
    while (!visible || document.hidden || paused) await new Promise((resolve) => waiters.push(resolve));
  }

  function togglePause() {
    paused = !paused;
    root.classList.toggle("paused", paused);
    pauseButton.setAttribute("aria-pressed", String(paused));
    say(pauseButton, paused ? TEXT.play : TEXT.pause);
    setVisible(visible);
  }

  async function loop() {
    for (let round = 0; ; round++) {
      usePalette(DEMO_PALETTES[round % DEMO_PALETTES.length]);
      const spaces = freshSpaces();
      const focused = spaces.find((space) => space.focus);
      dialog.hidden = true;
      jump.classList.remove("bump");
      say(note, TEXT.notes.start);
      await paint(spaces);
      await sleep(1600);

      dialog.hidden = false;
      say(note, TEXT.notes.typing);
      await preview(spaces, focused, "");
      await sleep(700);
      for (let i = 1; i <= NEW_NAME.length; i++) {
        await preview(spaces, focused, NEW_NAME.slice(0, i));
        await sleep(NEW_NAME[i - 1] === " " ? 120 : 75);
      }
      await sleep(900);

      dialog.hidden = true;
      say(note, TEXT.notes.enter);
      await paint(spaces, window.Herd.planOrder(spaces));
      const row = rowFor(focused);
      row.classList.add("flash");
      await sleep(2200);
      row.classList.remove("flash");

      spaces.find((space) => space.label === "ACME - web").state = "blocked";
      await paint(spaces, window.Herd.planOrder(spaces));
      jump.classList.add("bump");
      say(note, TEXT.notes.blocked);
      await sleep(4200);
    }
  }

  // With reduced motion, or if the loop fails, the end state the page was built with stays.
  if (reducedMotion) return;
  pauseButton.hidden = false;
  pauseButton.addEventListener("click", togglePause);
  new IntersectionObserver((entries) => setVisible(entries[0].isIntersecting), { threshold: 0.25 }).observe(root);
  document.addEventListener("visibilitychange", () => setVisible(visible));
  loop().catch((err) => console.error("herdr-tools demo stopped:", err));
})();
