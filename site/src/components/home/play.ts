// The reader's hand on the home page. What the page says without scripts is the state each part starts from.
import { one } from "@mrbogomips/components/line/dom";
import { initFlow } from "./play-flow";
import { initSpaces } from "./play-spaces";
import { initTabs } from "./play-tabs";

export function initHome(): void {
  const parts = [["[data-flow]", initFlow], ["[data-herder]", initSpaces], ["[data-tabs]", initTabs]] as const;
  for (const [selector, init] of parts) {
    const host = one(selector);
    if (host) init(host);
  }
}
