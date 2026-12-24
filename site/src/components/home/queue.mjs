// herdr-jump's rules for its list, for the scene of the home page: a port of the parts of attention.lua (rank, for agents
// that wait) and since.lua (ago). test_queue.py runs it under node against the Lua modules, so the two cannot drift apart.
// Plain JavaScript, so that node runs it as it is.

/** @typedef {"blocked" | "done"} Wait */
/** @typedef {{ readonly title: string, readonly status: Wait, readonly change: number }} Waiting */

/** The sort orders, as Tab cycles them. */
export const ORDERS = /** @type {const} */ (["fifo", "lifo", "name"]);
const RANK = { blocked: 1, done: 2 };

const byStatus = (a, b) => RANK[a.status] - RANK[b.status];
const byTitle = (a, b) => {
  const [ta, tb] = [a.title.toLowerCase(), b.title.toLowerCase()];
  return ta < tb ? -1 : ta > tb ? 1 : 0;
};

/**
 * The agents that wait, in the chosen order: blocked before done and, within each, the oldest or the newest change
 * first; or by title.
 * @template {Waiting} T
 * @param {readonly T[]} agents
 * @param {string} [order]
 * @returns {T[]}
 */
export function rank(agents, order = "fifo") {
  const newest = order === "lifo" ? -1 : 1;
  return [...agents].sort(order === "name"
    ? (a, b) => byTitle(a, b) || byStatus(a, b)
    : (a, b) => byStatus(a, b) || newest * (a.change - b.change));
}

/**
 * How long an agent has waited, as the list writes it: "<1m", "12m", "1h 5m".
 * @param {number} minutes
 */
export function ago(minutes) {
  const whole = Math.floor(minutes);
  if (whole < 1) return "<1m";
  if (whole < 60) return `${whole}m`;
  return whole % 60 ? `${Math.floor(whole / 60)}h ${whole % 60}m` : `${whole / 60}h`;
}
