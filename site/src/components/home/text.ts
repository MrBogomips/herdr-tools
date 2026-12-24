// The words of the home page, in both languages. What the tools print (blocked, done, the formats, the space names) stays as
// they print it.
export type Lang = "en" | "it";

interface Fact {
  readonly name: string;
  readonly says: string;
}

export interface HomeText {
  readonly opening: {
    title: string;
    lead: string;
    install: string;
    go: string;
    scene: string;
    agents: string;
    list: string;
    /** After the number of the menu bar, which none hides: none, one, more. */
    count: readonly [none: string, one: string, more: string];
    order: string;
    orders: Record<"fifo" | "lifo" | "name", string>;
    pause: string;
    play: string;
    legend: readonly [work: string, wait: string, dot: string];
    /** What happened, with {agent} for its name. */
    says: Record<"asks" | "answered" | "seen", string>;
  };
  readonly list: { title: string; text: string; alt: string; facts: readonly Fact[]; more: string };
  readonly spaces: {
    title: string;
    text: string;
    names: string;
    shuffle: string;
    sidebar: string;
    hint: readonly [indent: string, top: string, bottom: string];
    palette: string;
    assign: string;
    sticky: string;
    hash: string;
    config: string;
    dialog: string;
    dialogAlt: string;
    more: string;
  };
  readonly tabs: {
    title: string;
    text: string;
    where: string;
    places: readonly [repo: string, folder: string, worktree: string];
    format: string;
    standard: string;
    tab: string;
    byHand: string;
    hand: string;
    more: string;
  };
  readonly start: {
    title: string;
    text: string;
    mac: string;
    both: string;
    facts: readonly Fact[];
    guide: string;
    community: string;
  };
}

const en: HomeText = {
  opening: {
    title: "Many agents at work. The one waiting for you is one key away.",
    lead: "herdr-jump lists the agents that wait and takes you to the first, from any app on the Mac. Two plugins keep the rest readable, on macOS and Linux: spaces sorted and coloured by customer, tabs named after the folder at work.",
    install: "Install",
    go: "Go to the first",
    scene: "Six agents as six lines running up to now. A line is solid while its agent works and dotted while it waits; a dotted line runs on into its place in the list of herdr-jump, blocked agents first, then finished ones, the longest wait on top.",
    agents: "Agents",
    list: "Agents that wait",
    count: ["nobody is waiting", "agent waits for you", "agents wait for you"],
    order: "Order of the list",
    orders: { fifo: "Longest wait", lifo: "Shortest", name: "Name" },
    pause: "Pause the scene",
    play: "Resume the scene",
    legend: ["at work", "waiting for you", "you"],
    says: {
      asks: "{agent} asks for a permission.",
      answered: "Answered: {agent} is back at work.",
      seen: "{agent} had finished. Seen, it leaves the count.",
    },
  },
  list: {
    title: "The list opens over whatever is in front",
    text: "In the browser, in the mail, on another desktop: ⌃⌥⌘A opens the list, Enter brings the terminal forward on the right pane. The menu bar keeps the count in the meantime.",
    alt: "The list of herdr-jump with fictional agents: two blocked ones on top, then two finished ones, each with its wait and its shortcut from ⌘1 to ⌘4; below, an idle agent with a pink bookmark, a working agent with its three sub-sessions, and the legend.",
    facts: [
      { name: "The wait, in minutes", says: "Each row says how long the agent has been waiting and since when. ⌘1 to ⌘9 jump straight to one of them." },
      { name: "Quiet sub-sessions", says: "Agents started by another agent sit under it. A finished one stays out of the count, since the other agent hears about it; a blocked one is counted." },
      { name: "Bookmarks", says: "Space marks an agent to come back to, in pink, yellow or teal. The bookmark stays until it is cleared." },
      { name: "There and back", says: "⌃⌥⌘I brings the terminal forward. Pressed again, it returns to the app from before." },
    ],
    more: "All about herdr-jump",
  },
  spaces: {
    title: "Each customer together, in one colour",
    text: "Space Herder reads the names of the spaces and does the rest: the sidebar stays sorted, and every space of a customer has the same colour, worktrees included. Type your own names to see where they land.",
    names: "Spaces, in the order they were opened",
    shuffle: "Shuffle",
    sidebar: "Sidebar, sorted by Space Herder",
    hint: ["An indented line is a worktree of the space above. A final", ", set apart from the name, keeps a space on top; a final", ", at the bottom."],
    palette: "Palette",
    assign: "Colours",
    sticky: "sticky gives each new customer the least-used colour;",
    hash: "hash gives a customer the same colour on every machine.",
    config: "The config.json for this sidebar",
    dialog: "New spaces and new names go through a dialog that shows the place and the colour before Enter.",
    dialogAlt: "The new-space dialog of Space Herder: the folder, the name Initech - billing +, the head group, the row of colours with mauve selected, and a preview of the sidebar with the new space on top.",
    more: "All about Space Herder",
  },
  tabs: {
    title: "The tab says where the agent is working",
    text: "Herdr numbers its tabs. auto-tab-name gives each one the name of its folder, repository or branch, and follows the agent when it moves into a worktree.",
    where: "Move the agent",
    places: ["the repository", "a folder in it", "a worktree"],
    format: "Name of the tab in",
    standard: "default",
    tab: "Tabs",
    byHand: "release notes",
    hand: "A name given by hand stays as it is.",
    more: "All about auto-tab-name",
  },
  start: {
    title: "One command each, in any order",
    text: "Each tool works on its own, so one is enough to start.",
    mac: "macOS",
    both: "macOS and Linux",
    facts: [
      { name: "Readable before it runs", says: "Herdr shows the manifest and the commands of a plugin before installing it." },
      { name: "No dependencies", says: "The plugins need only Python, 3.9 or newer, and its standard library." },
      { name: "Nothing to set up", says: "herdr-jump asks the running Herdr server and needs no plugin. The installer adds Hammerspoon if it is missing." },
    ],
    guide: "Installation guide",
    community: "Community tools under the MIT licence, not affiliated with the Herdr project. The customers on this site are fictional.",
  },
};

const it: HomeText = {
  opening: {
    title: "Tanti agenti al lavoro. Quello che aspetta, a un tasto.",
    lead: "herdr-jump elenca gli agenti in attesa e porta al primo da qualsiasi app su macOS. Due plugin per macOS e Linux ordinano e colorano gli spazi per cliente e danno alle schede il nome della cartella in uso.",
    install: "Installa",
    go: "Vai al primo",
    scene: "Sei linee rappresentano sei agenti nel tempo, fino al momento attuale: continue mentre l’agente lavora, punteggiate mentre aspetta. Ogni tratto punteggiato prosegue fino al posto dell’agente nell’elenco di herdr-jump: prima gli agenti bloccati, poi quelli che hanno finito, con l’attesa più lunga in cima.",
    agents: "Agenti",
    list: "Agenti in attesa",
    count: ["nessuno in attesa", "agente in attesa", "agenti in attesa"],
    order: "Ordine dell’elenco",
    orders: { fifo: "Attesa più lunga", lifo: "Più breve", name: "Nome" },
    pause: "Metti in pausa la scena",
    play: "Riprendi la scena",
    legend: ["al lavoro", "in attesa", "chi risponde"],
    says: {
      asks: "{agent} chiede un permesso.",
      answered: "Risposta inviata: {agent} torna al lavoro.",
      seen: "{agent} aveva finito. Appena viene visto, esce dal conteggio.",
    },
  },
  list: {
    title: "L’elenco si apre sopra qualsiasi app",
    text: "Nel browser, nella posta, su un’altra scrivania: ⌃⌥⌘A apre l’elenco e Invio porta il terminale in primo piano, sul pannello giusto. Intanto la barra dei menu tiene il conto.",
    alt: "L’elenco di herdr-jump con agenti di fantasia: in cima due agenti bloccati, poi due che hanno finito, ciascuno con il tempo di attesa e la scorciatoia da ⌘1 a ⌘4; sotto, un agente inattivo con un segnalibro rosa, uno al lavoro con tre sottosessioni e la legenda.",
    facts: [
      { name: "Attesa in minuti", says: "Ogni riga indica da quanto tempo aspetta l’agente e da che ora. Da ⌘1 a ⌘9 si salta direttamente alla riga corrispondente." },
      { name: "Sottosessioni silenziose", says: "Gli agenti avviati da un altro agente compaiono subito sotto. Quando finiscono non entrano nel conteggio, perché li gestisce l’agente master; quando sono bloccati, sì." },
      { name: "Segnalibri", says: "Con la barra spaziatrice si contrassegna un agente su cui tornare, in rosa, giallo o verde acqua. Il segnalibro resta finché non viene tolto." },
      { name: "Andata e ritorno", says: "⌃⌥⌘I porta in primo piano il terminale. Premuto di nuovo, riporta all’app di prima." },
    ],
    more: "Tutto su herdr-jump",
  },
  spaces: {
    title: "Ogni cliente al suo posto, con il suo colore",
    text: "A Space Herder bastano i nomi degli spazi: la barra laterale resta ordinata e quelli di un cliente hanno lo stesso colore, worktree comprese. Scrivendo i nomi dei propri spazi si vede subito dove finisce ciascuno.",
    names: "Spazi nell’ordine di apertura",
    shuffle: "Mescola",
    sidebar: "Barra laterale ordinata da Space Herder",
    hint: ["Una riga rientrata indica una worktree dello spazio sopra. Un", " finale, staccato dal nome, tiene lo spazio in cima; un", " lo tiene in fondo."],
    palette: "Palette",
    assign: "Colori",
    sticky: "sticky assegna a ogni nuovo cliente il colore meno usato;",
    hash: "hash associa a ogni cliente lo stesso colore su ogni computer.",
    config: "Il config.json per questa barra",
    dialog: "Per creare o rinominare uno spazio, una finestra mostra posizione e colore prima di premere Invio.",
    dialogAlt: "La finestra di Space Herder per creare un nuovo spazio: la cartella, il nome Initech - billing +, il gruppo di testa, la riga dei colori con il malva selezionato e l’anteprima della barra laterale con il nuovo spazio in cima.",
    more: "Tutto su Space Herder",
  },
  tabs: {
    title: "La scheda mostra dove lavora l’agente",
    text: "Herdr numera le schede. auto-tab-name assegna a ciascuna il nome della cartella, del repository o del branch e segue l’agente quando passa in una worktree.",
    where: "Sposta l’agente",
    places: ["nel repository", "in una cartella interna", "in una worktree"],
    format: "Nome della scheda in",
    standard: "predefinito",
    tab: "Schede",
    byHand: "note di rilascio",
    hand: "Un nome dato a mano resta com’è.",
    more: "Tutto su auto-tab-name",
  },
  start: {
    title: "Un comando ciascuno, in qualsiasi ordine",
    text: "Ogni strumento funziona da solo: per cominciare ne basta uno.",
    mac: "macOS",
    both: "macOS e Linux",
    facts: [
      { name: "Si controlla prima di eseguire", says: "Prima di installare un plugin, Herdr ne mostra il manifest e i comandi." },
      { name: "Nessuna dipendenza", says: "Ai plugin serve solo Python dalla 3.9 in poi, con la libreria standard." },
      { name: "Niente da configurare", says: "herdr-jump interroga il server di Herdr già in esecuzione e non richiede plugin. Se manca Hammerspoon, ci pensa l’installer." },
    ],
    guide: "Guida all’installazione",
    community: "Strumenti della comunità con licenza MIT, non affiliati al progetto Herdr. I clienti citati nel sito sono di fantasia.",
  },
};

export const HOME: Record<Lang, HomeText> = { en, it };
export const LANGS = ["en", "it"] as const;

const NAMES = /herdr-jump|auto-tab-name|Space Herder/g;
/** The names of the tools do not break at the end of a line. */
export const whole = (text: string): string => text.replace(NAMES, (name) => `<span class="whole">${name}</span>`);
