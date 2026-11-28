/* herd.js: Space Herder's sort and colour rules, for the site's playground and demo.

   A port of space-herder/groups.py (split_label, plan_order), keys.py (derive_key, color_index)
   and sticky.py (assign), with the default config and no rules or overrides. test_herd.py runs
   it under node against the Python code, so the two cannot drift apart unnoticed.

   A space is {id, label, number, parent}: `number` is its 1-based place in the current sidebar,
   `parent` the id of the space holding its main checkout when it is a worktree, else null. */
(function (root) {
  "use strict";

  const GROUPS = ["home", "head", "default", "bottom"];
  const HOME_LABEL = "~";
  const MARKED_LABEL = /^(.*\S)\s+([+-])\s*$/;
  const MARKER_GROUPS = { "+": "head", "-": "bottom" };
  const SEPARATOR = " -";
  const IGNORE_SUFFIXES = [" +", " -"];
  const HASH_BYTES = 8;

  // Python's str.casefold for the names people type: lower case, plus the letters whose case
  // fold differs from their lower case form. Rarer folds (and the few whitespace characters the
  // two languages class differently) are left out.
  const FOLDS = { "ß": "ss", "ς": "σ", "µ": "μ", "ſ": "s", "ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st" };
  const FOLDABLE = new RegExp("[" + Object.keys(FOLDS).join("") + "]", "g");

  function casefold(text) {
    return text.toLowerCase().replace(FOLDABLE, (char) => FOLDS[char]);
  }

  function strip(text) {
    return text.replace(/^\s+|\s+$/g, "");
  }

  // [name without the group suffix, group]
  function splitLabel(label) {
    const marked = MARKED_LABEL.exec(label);
    const name = marked ? marked[1] : strip(label);
    const group = marked ? MARKER_GROUPS[marked[2]] : "default";
    return { name, group: name === HOME_LABEL ? "home" : group };
  }

  // Strings compare by code point, as in Python; `<` on strings compares UTF-16 code units,
  // which puts an emoji before "Ａ" (U+FF21).
  function compareValues(a, b) {
    if (typeof a !== "string") return a < b ? -1 : a > b ? 1 : 0;
    const left = Array.from(a, (char) => char.codePointAt(0));
    const right = Array.from(b, (char) => char.codePointAt(0));
    for (let i = 0; i < Math.min(left.length, right.length); i++) {
      if (left[i] !== right[i]) return left[i] < right[i] ? -1 : 1;
    }
    return left.length - right.length;
  }

  function compareTuples(a, b) {
    for (let i = 0; i < a.length; i++) {
      const order = compareValues(a[i], b[i]);
      if (order) return order;
    }
    return 0;
  }

  // Ids in sidebar order: by group, then by name without the suffix, ignoring case; worktree
  // children right under their parent.
  function planOrder(spaces) {
    const byId = new Map(spaces.map((space) => [space.id, space]));
    const sortKey = (space) => {
      const parent = space.parent ? byId.get(space.parent) || null : null;
      const head = parent || space;
      const headLabel = splitLabel(head.label);
      return [
        GROUPS.indexOf(headLabel.group),
        casefold(headLabel.name),
        head.number,
        parent ? 1 : 0,
        casefold(splitLabel(space.label).name),
        space.number,
      ];
    };
    const keyed = spaces.map((space) => ({ id: space.id, key: sortKey(space) }));
    keyed.sort((a, b) => compareTuples(a.key, b.key));
    return keyed.map((entry) => entry.id);
  }

  function stripSuffix(text) {
    for (const suffix of IGNORE_SUFFIXES) {
      if (text.endsWith(suffix) && text.length > suffix.length) {
        return text.slice(0, -suffix.length).replace(/\s+$/, "");
      }
    }
    return text;
  }

  // The part of the name that picks the colour: the text before " -", or the whole name.
  function deriveKey(label) {
    let text = label.normalize("NFC").split(/\s+/).filter(Boolean).join(" ");
    text = stripSuffix(text);
    const at = text.indexOf(SEPARATOR);
    const side = at >= 0 ? strip(text.slice(0, at)) : "";
    return casefold(at >= 0 && side ? side : text);
  }

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  // SHA-256 in plain JavaScript (FIPS 180-4), for pages without crypto.subtle: browsers offer it
  // only on HTTPS and localhost, so a copy served over plain HTTP still gets its colours.
  function sha256(bytes) {
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const length = bytes.length;
    const padded = new Uint8Array(Math.ceil((length + 9) / 64) * 64);
    padded.set(bytes);
    padded[length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, Math.floor(length / 0x20000000));
    view.setUint32(padded.length - 4, (length << 3) >>> 0);
    const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Uint32Array(64);
    for (let block = 0; block < padded.length; block += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(block + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, k] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (k + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        k = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      [a, b, c, d, e, f, g, k].forEach((value, i) => { h[i] = (h[i] + value) >>> 0; });
    }
    const digest = new Uint8Array(32);
    const out = new DataView(digest.buffer);
    h.forEach((value, i) => out.setUint32(i * 4, value));
    return digest;
  }

  async function digestOf(key) {
    const bytes = new TextEncoder().encode(key);
    if (root.crypto && root.crypto.subtle) return new Uint8Array(await root.crypto.subtle.digest("SHA-256", bytes));
    return sha256(bytes);
  }

  // sha256 of the key, first 8 bytes big-endian, modulo the palette size.
  async function colorIndex(key, size) {
    const digest = await digestOf(key);
    let value = 0n;
    for (let i = 0; i < HASH_BYTES; i++) value = (value << 8n) | BigInt(digest[i]);
    return Number(value % BigInt(size));
  }

  // Sticky mode with nothing remembered: from its hash colour on, each new key takes the first
  // colour used by the fewest keys so far. Returns a Map, since a key can be any text
  // ("__proto__", say).
  async function assignSticky(keys, size) {
    const use = new Array(size).fill(0);
    const indices = new Map();
    for (const key of keys) {
      const start = await colorIndex(key, size);
      let best = start;
      for (let offset = 1; offset < size; offset++) {
        const index = (start + offset) % size;
        if (use[index] < use[best]) best = index;
      }
      indices.set(key, best);
      use[best] += 1;
    }
    return indices;
  }

  // {space id: palette index}; worktree children take their parent's colour.
  async function colourSpaces(spaces, palette, assign) {
    const size = palette.length;
    const byId = new Map(spaces.map((space) => [space.id, space]));
    const keyOf = new Map();
    for (const space of spaces) {
      const parent = space.parent ? byId.get(space.parent) : null;
      keyOf.set(space.id, deriveKey((parent || space).label));
    }
    const keys = [...new Set(keyOf.values())];
    let indices = new Map();
    if (assign === "sticky") {
      indices = await assignSticky(keys, size);
    } else {
      for (const key of keys) indices.set(key, await colorIndex(key, size));
    }
    const colours = {};
    for (const space of spaces) colours[space.id] = indices.get(keyOf.get(space.id));
    return colours;
  }

  // One space per non-blank line, in sidebar order; an indented line is a worktree of the
  // closest unindented line above it.
  function parseSpaces(text) {
    const spaces = [];
    let parent = null;
    for (const line of text.split(/\r?\n/)) {
      const label = strip(line);
      if (!label) continue;
      const id = String(spaces.length + 1);
      const indented = /^\s/.test(line);
      spaces.push({ id, label, number: spaces.length + 1, parent: indented && parent ? parent : null });
      if (!indented) parent = id;
    }
    return spaces;
  }

  const api = { GROUPS, sha256, splitLabel, planOrder, deriveKey, colorIndex, colourSpaces, parseSpaces };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Herd = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
