# Pstack for DSH in DeepSeek Harness

This bundle ships two skill sources. Read this file once per session before
following a skill from either one:

- **pstack** (Cursor) skills live under `skills/pstack/<name>/`. Their bodies
  use Cursor tool names.
- **Matt Pocock** skills live under `skills/matt/<name>/`. Their bodies use
  Claude Code tool names.

Map the names in a skill with the tables below. If a field has no row, drop it
and say so. Never pass a field or value the tool schema rejects.

## Where files are

- `<resourceBase>` is the skill's own directory, printed by DSH as
  `Base directory for this skill`.
- `<bundle>` is this package's root and is three levels above every skill
  directory: `<resourceBase>/../../..`. It holds `skills/`, `docs/`, and the
  other bundled support files.
- `<pstack>` in pstack skills means `<bundle>`, not `<resourceBase>`.
  The pstack docs are at `<bundle>/docs/guide/`; the upstream harness reference
  is `<bundle>/docs/harness/claude-code.md`.
- Matt's upstream README is at `<bundle>/docs/upstream-matt-README.md`.

## Common tools

| Cursor / Claude Code | DSH |
| --- | --- |
| `Task`, "spawn a subagent", "use a fresh context window" | `subagent` (async, completion notice in a later turn). Use `pstack_subagent` when you need `provider` + `model` + `reasoning_effort` for the child route. Several calls in one message run in parallel. |
| `AskQuestion`, `AskUserQuestion` | `ask_user_question`. |
| Open a todo list, or copy steps into the todo tool | `todo_write`. Keep it updated at each phase. |
| `Skill` tool, or "call the skill named X" | Call the DSH `skill` tool with the exact skill name when the skill is model-invocable. pstack skills and Matt's user-invoked skills are refused by `skill`; read `<bundle>/skills/<source>/<name>/SKILL.md`, where `<source>` is `pstack` or `matt`, and follow it. |
| Tell the user to run a skill | Write `/name`: DSH injects the body when a user-invocable skill is sent. pstack skills are user-invocable; Matt's `disable-model-invocation: true` skills are too. |
| `Grep`, `Glob` | `grep`, `glob`. |
| `Read`, `Bash`, patch/edit tools | `read`, `bash`, `edit`/`write`. |
| Worktree isolation / parallel implementers | `bash` with `git worktree`, and one `subagent` per unit. DSH subagents inherit the session's tools. |

## Name clashes

Both sources ship in one catalog, so two Matt skills use names prefixed to keep
pstack's names stable:

| Upstream Matt name | Name in this bundle |
| --- | --- |
| `tdd` | `matt-tdd` |
| `teach` | `matt-teach` |

Use the right-hand name in `skill` calls, `/` commands, and file paths. All
references inside the copied Matt Markdown were rewritten to those names.

## pstack mapping

pstack skills use Cursor names.

### Tools

| Cursor | DSH |
| --- | --- |
| `Task` | `pstack_subagent` (preferred; async, completion notice arrives in a later turn) or `subagent`. `pstack_subagent` also accepts `provider` + `model` + `reasoning_effort` for a different child route. |
| Run another pstack skill (``/name`` or "the **name** skill") | These skills are `disable-model-invocation: true`, so the `skill` tool refuses them. `read` `<bundle>/skills/pstack/<name>/SKILL.md` and follow it. When you tell the user to type one, write `/name`. |
| `AskQuestion` | `ask_user_question`. |
| Open a todolist, or copy steps into the todolist tool | `todo_write`. Keep it updated at each phase. |
| `Grep`, `Glob` | `grep`, `glob`. |
| `Read`, `Bash`, patch/edit tools | `read`, `bash`, `edit`/`write`. |

### Subagent fields

| Cursor | DSH |
| --- | --- |
| `subagent_type: generalPurpose` | Omit; DSH has one subagent type. Put the role in the prompt. |
| `subagent_type: poteto-agent` | `subagent` (or `pstack_subagent`) with `name: "poteto-agent"` and the role brief in `prompt`. |
| `model:` slug in the agent file | It holds a Cursor slug. DSH agents run the session route; omit `model`, `provider`, and `reasoning_effort` unless the user pinned a route. See Models. |
| `readonly: true` | No readonly field. Say "do not edit files" in the prompt and check `git status` afterward. |
| `environment: "cloud"` | No cloud runners. Use a local `git worktree` when the step needs isolation; otherwise skip with the line. |
| `run_in_background: true` | Omit; DSH subagents run asynchronously by default. |
| `resume` | `send_message` to a continuable child, or paste the earlier result into a new child's brief. |
| `file_attachments` | List the absolute paths in the prompt. |
| Tools the child may use | Say it in the prompt; DSH subagents inherit the session's tools. |

### Models

| Cursor | DSH |
| --- | --- |
| `claude-<family>-<version>-<effort>[-fast]`, e.g. `claude-opus-5-5-xhigh-fast` | No equivalent. Omit the model override so the child runs the configured DSH route; say "running the session model". |
| A `gemini-*` or other non-Claude slug | Omit the model override and say so. |
| `auto` or `inherit-parent` | Omit the model override. |
| `~/.cursor/rules/pstack-models.mdc` role map | Not applicable: DSH has no per-user always-on rule file for this. Omit the role map and say it is unavailable. |

### Paths

| Cursor | DSH |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `<bundle>/skills/pstack/<name>/` for this bundle's copy, or `$DSH_HOME/skills/<name>/` for user-installed skills. |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | The installed bundle (this package); `package.json` is the manifest. |
| `.cursor/rules/*.mdc` | No `.mdc` rules. Use `AGENTS.md` (workspace) or a Host `systemPrompt` section. |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | `<bundle>/<path>` when that file exists; the bundle ships the skills and `docs/guide/`. Read the local copy, do not fetch. |
| Transcripts in `~/.cursor/projects/<slug>/agent-transcripts/` | DSH keeps session logs under `$DSH_HOME`; read the active session through the session APIs rather than globbing a JSONL path. If that is unavailable, use the `recall` skill's fallback. |

### Cursor-only features

DSH has no Cursor Automations, Bugbot, Cursor cloud agents, Cursor `/loop`, or
built-in canvas/UI generators. When a step needs one, put one line in your
reply, `Skipped in DeepSeek Harness: <step>. <reason>.`, then go on to the next
step. Do not stop, ask, or retry. When a later step needs what the skipped
step made, such as a URL or a key, leave a placeholder and name it in the line.

| Cursor | DSH |
| --- | --- |
| Cursor Automations, routine calls, automations webhooks | Skip with the line; a DSH scheduled task can replace a timed wake when the user asks for one. |
| Bugbot | Bugbot comments on a GitHub PR are ordinary review threads; triage them with the forge command the step gives. |
| Cursor cloud agents (`environment: "cloud"`, cloud dashboards) | Use a local worktree when isolation is needed, or skip with the line. |
| Cursor `/loop` | Skip with the line; use a DSH scheduled task only when the user asks. |
| A built-in PR tool | Use the forge command the step gives, such as `gh pr create`. That is not a skip, so write no line. |
| `make-bot-ui`, `ketchup-video`, `automate-me`, `setup-pstack` | Not shipped in this port. Skip with the line. |

## Matt Pocock mapping

Matt's skills are mostly harness-agnostic prose; these are the concrete
mappings for the Claude Code vocabulary they use.

| Claude Code | DSH |
| --- | --- |
| `Skill` tool with a model-invocable skill (`matt-tdd`, `code-review`, `grilling`, `codebase-design`, `domain-modeling`, `research`, `writing-for-agents`, ...) | Call `skill` with the exact name. |
| `Skill` tool with a user-invoked skill (its frontmatter has `disable-model-invocation: true`, e.g. `grill-me`, `to-spec`, `to-tickets`, `implement`, `ask-matt`, `retro`, `handoff`) | `skill` refuses it. Read `<bundle>/skills/matt/<name>/SKILL.md` and follow it. If the user should run it, tell them `/name`. |
| `AskUserQuestion` | `ask_user_question`; if it is unavailable, ask one question at a time in prose. |
| `Task` / subagents / "fresh context window" / "run in the background" | `subagent` (async, fresh context). Use `pstack_subagent` for a route override. One call per independent unit, several in the same message for the parallel frontier. |
| `TodoWrite` | `todo_write`. |
| Agent teams / a shared task board | Not a separate DSH tool here. Use parallel subagents and coordinate through files or `send_message`. If DSH's team task tools are present, they may be used for the shared board. |
| `CLAUDE.md` and `AGENTS.md` | DSH reads both at the workspace root. Edit whichever the skill tells you to edit; `setup-matt-pocock-skills` prefers the existing `CLAUDE.md` and never creates both. |
| Claude Code hooks | Matt's hooks are repo-level checks (lint, typecheck, test, pre-commit, CI). Put them in the repo's own scripts/CI, not in a DSH-only mechanism. |
| Worktrees / branches for implementers | Create them with `bash` (`git worktree add`, `git switch -c`); DSH does not create them automatically for subagents. |
| `~/.claude/skills/` (personal skills) | `$DSH_HOME/skills/<name>/`, or this bundle at `<bundle>/skills/matt/<name>/`. |
| "Use the ticket/issue tracker" via `gh` or `glab` | Same CLI commands through `bash`, per the repo's `docs/agents/issue-tracker.md`. |

## The prompt bar

This bundle also adds a **Skills** prompt bar in the composer (also on the
new-session welcome page): pick a curated workflow prompt, insert it, then fill
the placeholders. The prompts cover both pstack and Matt's skills, and are
starting points, not replacements for the skill bodies.