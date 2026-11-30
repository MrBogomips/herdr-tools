local h = ...
local family = h.load("family")

-- An agent as `herdr agent list` reports it, trimmed to the fields family.lua reads.
local function agent(pane, tab, cwd, name, tokens)
  return { pane_id = pane, tab_id = tab, workspace_id = pane:match("^([^:]+)"), cwd = cwd, name = name,
    tokens = tokens }
end

return {
  a_child_in_its_own_tab_belongs_to_the_master_of_its_workspace_holding_its_folder = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub/"),
      agent("w1:p2", "w1:t2", "/hub/design", "design"),
      agent("w1:p3", "w1:t3", "/hubble", "other"),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1" })
  end,

  a_child_in_another_workspace_is_not_matched_by_folder = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w2:p2", "w2:t2", "/hub/design", "design"),
    })
    h.eq(f.parentOf, {})
  end,

  the_first_unnamed_agent_of_a_tab_is_its_master_and_every_other_agent_its_child = function()
    -- An ACME hub tab: four unnamed agents in layout order, the oldest pane (p30) last.
    local f = family.of({
      agent("w12:p3W", "w12:t0", "/hub"),
      agent("w12:p3Z", "w12:t0", "/hub/design"),
      agent("w12:p41", "w12:t0", "/hub/prototype"),
      agent("w12:p30", "w12:t0", "/hub/design/.claude/worktrees/feature-16"),
      agent("w12:p50", "w12:t1", "/elsewhere"),
    })
    h.eq(f.parentOf, { ["w12:p3Z"] = "w12:p3W", ["w12:p41"] = "w12:p3W", ["w12:p30"] = "w12:p3W" })
    h.eq(f.childrenOf, { ["w12:p3W"] = { "w12:p3Z", "w12:p41", "w12:p30" } })
  end,

  a_named_agent_first_in_the_tab_is_still_a_child_of_the_first_unnamed_one = function()
    local f = family.of({
      agent("w1:p2", "w1:t1", "/hub/design", "design"),
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p3", "w1:t1", "/elsewhere"),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1", ["w1:p3"] = "w1:p1" })
    h.eq(f.childrenOf, { ["w1:p1"] = { "w1:p2", "w1:p3" } })
  end,

  unnamed_agents_in_one_folder_or_unrelated_folders_still_form_a_family = function()
    local f = family.of({ agent("w1:p1", "w1:t1", "/repo"), agent("w1:p2", "w1:t1", "/repo"),
      agent("w1:p3", "w1:t1", nil) })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1", ["w1:p3"] = "w1:p1" })
  end,

  two_masters_holding_the_folder_leave_the_child_top_level = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p2", "w1:t2", "/hub"),
      agent("w1:p3", "w1:t3", "/hub/design", "design"),
    })
    h.eq(f.parentOf, {})
  end,

  named_agents_alone_and_an_empty_name_are_top_level = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub", "solo"),
      agent("w1:p2", "w1:t2", "/hub/x", ""),
      agent("w1:p3", "w1:t3", nil, "nofolder"),
    })
    h.eq(f.parentOf, {})
    h.eq(f.childrenOf, {})
  end,

  a_named_agent_alone_in_a_tab_of_named_agents_is_not_their_master = function()
    -- Helpers in a tab of their own: none of them is a master, each goes to the workspace master.
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p2", "w1:t2", "/hub/design", "design"),
      agent("w1:p3", "w1:t2", "/hub/product", "product"),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1", ["w1:p3"] = "w1:p1" })
  end,

  an_unnamed_child_is_not_a_master_for_named_agents_in_other_tabs = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p2", "w1:t1", "/hub/design"),
      agent("w1:p3", "w1:t2", "/hub/design/sub", "sub"),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1", ["w1:p3"] = "w1:p1" })
  end,

  a_declared_parent_wins_over_the_tab_rule = function()
    -- A launcher put the child in another tab and wrote parent_pane on its pane.
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p4", "w1:t2", "/other"),
      agent("w1:p5", "w1:t2", "/elsewhere", nil, { parent_pane = "w1:p1" }),
    })
    h.eq(f.parentOf, { ["w1:p5"] = "w1:p1" })
    h.eq(f.childrenOf, { ["w1:p1"] = { "w1:p5" } })
  end,

  a_declared_child_first_in_its_tab_does_not_become_its_master = function()
    local f = family.of({
      agent("w1:p2", "w1:t1", "/hub/a", nil, { parent_pane = "w1:p9" }),
      agent("w1:p3", "w1:t1", "/hub/b"),
      agent("w1:p4", "w1:t1", "/hub/c"),
      agent("w1:p9", "w1:t9", "/hub"),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p9", ["w1:p4"] = "w1:p3" })
  end,

  a_declared_parent_that_is_a_sub_session_hands_the_child_to_its_master = function()
    -- One level only: the child of a sub-session goes under that sub-session's master.
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p2", "w1:t1", "/hub/a"),
      agent("w1:p3", "w1:t2", "/hub/a/x", nil, { parent_pane = "w1:p2" }),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1", ["w1:p3"] = "w1:p1" })
    h.eq(f.childrenOf, { ["w1:p1"] = { "w1:p2", "w1:p3" } })
  end,

  a_parent_token_naming_no_listed_agent_or_itself_is_ignored = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p2", "w1:t1", "/hub/a", nil, { parent_pane = "w9:p1" }),
      agent("w1:p3", "w1:t3", "/x", nil, { parent_pane = "w1:p3" }),
      agent("w1:p4", "w1:t4", "/y", nil, { parent_pane = 7 }),
      agent("w1:p5", "w1:t5", "/z", nil, "junk"),
    })
    h.eq(f.parentOf, { ["w1:p2"] = "w1:p1" })
  end,

  parents_declared_in_a_loop_leave_both_top_level = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/a", nil, { parent_pane = "w1:p2" }),
      agent("w1:p2", "w1:t2", "/b", nil, { parent_pane = "w1:p1" }),
    })
    h.eq(f.parentOf, {})
    h.eq(f.childrenOf, {})
  end,

  none_has_no_family = function()
    h.eq(family.none(), { parentOf = {}, childrenOf = {} })
  end,

  counts_say_how_many_masters_and_sub_sessions = function()
    local f = family.of({
      agent("w1:p1", "w1:t1", "/hub"),
      agent("w1:p2", "w1:t1", "/hub/a", "a"),
      agent("w1:p3", "w1:t1", "/hub/b", "b"),
    })
    h.eq(family.counts(f), { masters = 1, children = 2 })
    h.eq(family.counts(family.none()), { masters = 0, children = 0 })
  end,
}
