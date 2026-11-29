// The visible text of the content components, per language. The terminal mocks show Herdr's and
// the plugins' own interface, which is in English, so their labels (spaces, rename space, head +,
// the formats) stay as the plugins print them; only the narration around them is translated.

export type Lang = "en" | "it";

export interface Strings {
  demo: {
    label: string;
    clock: string;
    notes: { start: string; typing: string; enter: string; blocked: string; end: string };
    pause: string;
    play: string;
    pauseLabel: string;
    /** "{n} of {total}", where {n} is the ordinal place. */
    lands: string;
  };
  playground: {
    names: string;
    hintIndent: string;
    hintTop: string;
    hintBottom: string;
    palette: string;
    assign: string;
    sticky: string;
    hash: string;
    terminal: string;
    /** "{spaces} spaces · {customers} customers" */
    counter: string;
    swatches: string;
    inUse: string;
  };
  tabNames: { before: string; after: string; caption: string };
  palettes: { colours: string };
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    demo: {
      label:
        "Animated demo: a space is renamed to Initech - billing +, takes Initech's colour, moves to the head group, and then herdr-jump counts a blocked agent",
      clock: "Thu 15:42",
      notes: {
        start: "A new space, named after its folder, lands at the bottom.",
        typing: "Rename it, and the colour matches the customer as you type.",
        enter: "Press Enter. \" +\" pins it to the head group, next to its customer's colour.",
        blocked: "When an agent needs you, herdr-jump counts it. ⌃⌥⌘A takes you there.",
        end: "Renamed, recoloured, sorted · herdr-jump counts 2 agents waiting",
      },
      pause: "❚❚ pause animation",
      play: "▶ play animation",
      pauseLabel: "Pause the animation",
      lands: "{n} of {total}",
    },
    playground: {
      names: "Your spaces, one per line",
      hintIndent: "Indent a line to make it a worktree of the space above. End a name with",
      hintTop: "to keep it at the top, or",
      hintBottom: "to park it at the bottom.",
      palette: "palette",
      assign: "assign",
      sticky: "keeps customers apart by giving each new one the least-used colour.",
      hash: "gives each customer the same colour on every machine, with nothing stored.",
      terminal: "sidebar, after Space Herder",
      counter: "{spaces} spaces · {customers} customers",
      swatches: "Palette colours; outlined ones are in use",
      inUse: "in use",
    },
    tabNames: {
      before: "before",
      after: "after",
      caption: "Before: tabs named 1, 2, 3. After: each tab shows where its pane is working, including the worktree branch.",
    },
    palettes: { colours: "colours" },
  },
  it: {
    demo: {
      label:
        "Demo animata: uno spazio viene rinominato in Initech - billing +, prende il colore di Initech, sale nel gruppo di testa e poi herdr-jump conta un agente bloccato",
      clock: "gio 15:42",
      notes: {
        start: "Un nuovo spazio finisce in fondo con il nome della cartella.",
        typing: "Rinominalo: mentre scrivi, il colore segue il cliente.",
        enter: "Invio: \" +\" lo fissa nel gruppo di testa, accanto al colore del cliente.",
        blocked: "Un agente ha bisogno di te: herdr-jump lo conta. ⌃⌥⌘A ti ci porta.",
        end: "Rinominato, ricolorato, ordinato · herdr-jump conta 2 agenti in attesa",
      },
      pause: "❚❚ ferma l'animazione",
      play: "▶ avvia l'animazione",
      pauseLabel: "Ferma l'animazione",
      lands: "{n} di {total}",
    },
    playground: {
      names: "I tuoi spazi, uno per riga",
      hintIndent: "Indenta una riga per farne una worktree dello spazio sopra. Termina un nome con",
      hintTop: "per tenerlo in cima, o con",
      hintBottom: "per parcheggiarlo in fondo.",
      palette: "palette",
      assign: "assegnazione",
      sticky: "tiene separati i clienti: ogni nuovo cliente prende il colore meno usato.",
      hash: "assegna a ogni cliente lo stesso colore su tutte le macchine, senza salvare nulla.",
      terminal: "barra laterale, dopo Space Herder",
      counter: "{spaces} spazi · {customers} clienti",
      swatches: "Colori della palette; quelli con il bordo sono in uso",
      inUse: "in uso",
    },
    tabNames: {
      before: "prima",
      after: "dopo",
      caption: "Prima: schede numerate 1, 2, 3. Dopo: ognuna indica dove lavora il pannello, compreso il branch della worktree.",
    },
    palettes: { colours: "colori" },
  },
};

/** "2nd" in English, "2º" in Italian. */
export function ordinal(n: number, lang: Lang): string {
  if (lang === "it") return `${n}º`;
  const suffix = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
  return n + suffix;
}

export const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
