// herd.js is a CommonJS module for node (test_herd.py requires it), so the bundler wraps it and it
// never sets window.Herd itself: expose it here for demo.js and playground.js, imported after this.
import Herd from "./herd.js";

window.Herd = Herd;
