"""The home's scene (src/components/home/queue.mjs) must order and time its agents like herdr-jump.

The same agents go through queue.mjs under node and through the Spoon's own Lua modules, attention.lua
and since.lua, in every sort order. Skipped when node or Lua is missing: the CI job that runs the
site's tests has no Lua, so run it by hand after changing either side.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import unittest
from pathlib import Path
from typing import List

SITE = Path(__file__).resolve().parent
QUEUE = SITE / "src" / "components" / "home" / "queue.mjs"
SPOON = SITE.parent / "herdr-jump" / "HerdrJump.spoon"
NODE = shutil.which("node")
LUA = shutil.which("lua5.4") or shutil.which("lua")

ORDERS = ("fifo", "lifo", "name")
MINUTES = (0, 0.5, 1, 12.9, 59, 60, 65, 125, 1439)
# title, status, state change counter
AGENTS = [
    ("LUMON-WEB-Checkout", "done", 4),
    ("ACME-API-Fix-Auth", "blocked", 9),
    ("globex-etl-Loader", "done", 7),
    ("INITECH-CRM-Import", "blocked", 11),
    ("ACME-WEB-Release", "done", 2),
    ("GLOBEX-DOCS-Guide", "blocked", 3),
]

NODE_HARNESS = """
import(process.argv[1]).then(({ rank, ago, ORDERS }) => {
  const { agents, minutes } = JSON.parse(process.argv[2]);
  const list = agents.map(([title, status, change]) => ({ title, status, change }));
  const lines = ORDERS.map((order) => rank(list, order).map(({ title }) => title).join(","));
  console.log([...lines, minutes.map(ago).join(",")].join("\\n"));
});
"""


def lua_harness() -> str:
    agents = ",".join(
        "{{pane_id={0!r},terminal_title={0!r},agent_status={1!r},state_change_seq={2},completion_seq={2}}}".format(*agent)
        for agent in AGENTS)
    return """
local attention = dofile("{spoon}/attention.lua")
local since = dofile("{spoon}/since.lua")
local agents = {{{agents}}}
for _, order in ipairs(attention.ORDERS) do
  local titles = {{}}
  for i, agent in ipairs(attention.rank(agents, {{}}, order)) do titles[i] = agent.terminal_title end
  print(table.concat(titles, ","))
end
local ages = {{}}
for i, minutes in ipairs({{{minutes}}}) do ages[i] = since.ago(minutes * 60) end
print(table.concat(ages, ","))
""".format(spoon=SPOON, agents=agents, minutes=",".join(str(m) for m in MINUTES))


def run(command: List[str]) -> List[str]:
    return subprocess.run(command, check=True, stdout=subprocess.PIPE, universal_newlines=True).stdout.splitlines()


@unittest.skipUnless(NODE and LUA, "needs node and Lua")
class Queue(unittest.TestCase):
    def test_orders_and_ages_match_the_spoon(self) -> None:
        data = json.dumps({"agents": AGENTS, "minutes": MINUTES})
        ours = run([str(NODE), "-e", NODE_HARNESS, str(QUEUE), data])
        theirs = run([str(LUA), "-e", lua_harness()])
        self.assertEqual(len(theirs), len(ORDERS) + 1)
        for what, mine, lua in zip(ORDERS + ("ages",), ours, theirs):
            with self.subTest(what=what):
                self.assertEqual(mine, lua)


if __name__ == "__main__":
    unittest.main()
