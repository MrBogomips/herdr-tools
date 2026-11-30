-- Which Herdr agents are sub-sessions of another one, read from `herdr agent list` alone.
-- Pure Lua: no hs.* calls, so it runs under plain Lua in the tests.
--
-- A declared parent comes first: a launcher that starts an agent in a pane (session-hub does) writes
-- the pane token parent_pane=<its own pane id> on it (`herdr pane report-metadata <pane> --token`),
-- and `herdr agent list` returns it in the agent's tokens. Such an agent is a sub-session of the agent
-- it names, wherever its pane is, or of that agent's master when the named agent is a sub-session
-- itself: one level only. A token naming no listed agent, or the agent itself, counts for nothing.
-- The rules below place the agents without a declared parent.
--
-- A tab is a family: its first unnamed agent is the master, every other agent of the tab is a
-- sub-session of it, however its pane was opened. `herdr agent list` lists the agents in the order
-- of the pane layout (top left first, as `herdr pane layout` draws them), which tells the first.
-- A session that starts helpers with `herdr agent start <name>` gives each one a Herdr name and has
-- none itself, so a named agent is never a master: when the master is not the first pane, the
-- named helpers placed before it are still its children.
-- A tab of named agents only (helpers in tabs of their own) has no master: each of its agents is
-- the child of the only master of its workspace whose folder holds the agent's folder.
--
-- Fields read: pane_id, name, tab_id, workspace_id, cwd, tokens.parent_pane.

local M = {}

local function text(value)
  return type(value) == "string" and value ~= ""
end

local function named(agent)
  return text(agent.name)
end

local function trimmed(path)
  if type(path) ~= "string" or path == "" then
    return nil
  end
  local stripped = path:gsub("/+$", "")
  return stripped ~= "" and stripped or "/"
end

-- Whether folder `outer` is `inner` or holds it.
local function holds(outer, inner)
  outer, inner = trimmed(outer), trimmed(inner)
  if outer == nil or inner == nil then
    return false
  end
  if outer == inner or outer == "/" then
    return true
  end
  return inner:sub(1, #outer + 1) == outer .. "/"
end

local function add(index, key, agent)
  if key ~= nil then
    index[key] = index[key] or {}
    table.insert(index[key], agent)
  end
end

-- The agents of each tab, in list order.
local function byTab(agents)
  local tabs, order = {}, {}
  for _, agent in ipairs(agents) do
    if agent.tab_id ~= nil and tabs[agent.tab_id] == nil then
      order[#order + 1] = agent.tab_id
    end
    add(tabs, agent.tab_id, agent)
  end
  return tabs, order
end

-- The agents of the list other than master.
local function others(members, master)
  local list = {}
  for _, agent in ipairs(members) do
    if agent ~= master then
      list[#list + 1] = agent
    end
  end
  return list
end

-- The master of a tab, its first unnamed agent, and its children there, or nil when every agent of
-- the tab is named.
local function tabFamily(members)
  for _, agent in ipairs(members) do
    if not named(agent) then
      return agent, others(members, agent)
    end
  end
  return nil
end

-- The master of a named agent in a tab without a master, or nil: the only master of its workspace
-- whose folder holds the agent's folder.
local function workspaceMaster(agent, masters)
  local found
  for _, candidate in ipairs(agent.workspace_id and masters[agent.workspace_id] or {}) do
    if holds(candidate.cwd, agent.cwd) then
      if found then
        return nil
      end
      found = candidate
    end
  end
  return found
end

-- The agent each agent's parent_pane token names, when it is another listed agent: agent -> agent.
-- Also returns the agents by pane id.
local function declaredParents(agents)
  local byPane, declared = {}, {}
  for _, agent in ipairs(agents) do
    byPane[agent.pane_id] = agent
  end
  for _, agent in ipairs(agents) do
    local pane = type(agent.tokens) == "table" and agent.tokens.parent_pane
    local parent = type(pane) == "string" and byPane[pane]
    if parent and parent ~= agent then
      declared[agent] = parent
    end
  end
  return declared, byPane
end

-- { parentOf = child pane id -> master pane id, childrenOf = master pane id -> { child pane ids } }.
function M.of(agents)
  local parentOf, childrenOf = {}, {}
  local function link(child, master)
    parentOf[child.pane_id] = master.pane_id
    childrenOf[master.pane_id] = childrenOf[master.pane_id] or {}
    table.insert(childrenOf[master.pane_id], child.pane_id)
  end
  local declared, byPane = declaredParents(agents)
  local undeclared = {}
  for _, agent in ipairs(agents) do
    if declared[agent] == nil then
      undeclared[#undeclared + 1] = agent
    end
  end
  local tabs, order = byTab(undeclared)
  -- The masters of each workspace, for helpers in tabs of their own.
  local masters = {}
  for _, tab in ipairs(order) do
    local master, children = tabFamily(tabs[tab])
    if master then
      add(masters, master.workspace_id, master)
      for _, child in ipairs(children) do
        link(child, master)
      end
    end
  end
  for _, agent in ipairs(undeclared) do
    if named(agent) and parentOf[agent.pane_id] == nil then
      local master = workspaceMaster(agent, masters)
      if master then
        link(agent, master)
      end
    end
  end
  -- The top of the chain above an agent, or nil on a loop of declared parents.
  local function top(agent)
    local seen = {}
    while not seen[agent] do
      seen[agent] = true
      local up = declared[agent] or byPane[parentOf[agent.pane_id]]
      if up == nil then
        return agent
      end
      agent = up
    end
    return nil
  end
  for _, agent in ipairs(agents) do
    local master = declared[agent] and top(declared[agent])
    if master and master ~= agent then
      link(agent, master)
    end
  end
  return { parentOf = parentOf, childrenOf = childrenOf }
end

-- How many masters and sub-sessions a family has, for Diagnostics.
function M.counts(fam)
  local counts = { masters = 0, children = 0 }
  for _, children in pairs(fam.childrenOf) do
    counts.masters = counts.masters + 1
    counts.children = counts.children + #children
  end
  return counts
end

-- No family at all: every agent top-level.
function M.none()
  return { parentOf = {}, childrenOf = {} }
end

return M
