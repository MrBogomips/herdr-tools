// The visible text of the components of the documentation pages, per language; the home's is in components/home/text.ts. What
// the plugins print stays as they print it.

export type Lang = "en" | "it";

export interface Strings {
  tabNames: { before: string; after: string; caption: string };
  palettes: { colours: string };
  menuBar: { label: string; none: string; some: string; down: string };
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    tabNames: {
      before: "Before",
      after: "After",
      caption: "Before, the tabs are numbered. After, with the repo_branch format, each one shows the repository and the branch its pane works on, worktrees included.",
    },
    palettes: { colours: "colours" },
    menuBar: { label: "The menu bar icon in its three states", none: "nothing waiting", some: "2 agents wait for you", down: "Herdr cannot be read" },
  },
  it: {
    tabNames: {
      before: "Prima",
      after: "Dopo",
      caption: "Prima, le schede sono numerate. Dopo, con il formato repo_branch, ognuna mostra il repository e il branch su cui lavora il suo pannello, worktree comprese.",
    },
    palettes: { colours: "colori" },
    menuBar: { label: "L’icona nella barra dei menu nei suoi tre stati", none: "nessuno in attesa", some: "2 agenti in attesa", down: "Herdr non leggibile" },
  },
};
