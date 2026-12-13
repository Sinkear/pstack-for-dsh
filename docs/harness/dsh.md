# pstack in DeepSeek Harness

pstack skills use Cursor names. In DeepSeek Harness (DSH), read this file once
per session, then map each Cursor name in a skill with the tables below.
`<pstack>` means the folder that holds `skills/` and `docs/` — in DSH this is
the `resourceBase` path printed by the skill catalog, and it is an absolute
directory at runtime. If a Cursor field has no row, drop it and say so. Never
pass a field or value the tool schema rejects.

## Tools

| Cursor | DSH |
| --- | --- |
| `Task` | `pstack_subagent` (preferred; async, completion notice arrives in a later turn) or `subagent`. `pstack_subagent` also accepts `provider` + `model` + `reasoning_effort` for a different child route. |
| `AskQuestion` | `ask_user_question`. |
| Open a todolist, or copy steps into the todolist tool | `todo_write`. Keep it updated at each phase. |
| Run another pstack skill (``/name`` or "the **name** skill") | These skills are `disable-model-invocation: true`, so the `skill` tool refuses them. `read` `<resourceBase>/<name>/SKILL.md` and follow it. When you tell the user to type one, write `/name`: DSH injects the skill body when the user sends `/name`. |
| `Grep`, `Glob` | `grep`, `glob`. |
| `Read`, `Bash`, patch/edit tools | `read`, `bash`, `edit`/`write`. |

## Subagent fields

| Cursor | DSH |
| --- | --- |
| `subagent_type: generalPurpose` | Omit; DSH has one subagent type. Put the role in the prompt. |
| `subagent_type: poteto-agent` | `subagent` with `name: "poteto-agent"` and the role brief in `prompt`. |
| `model:` slug in the agent file | It holds a Cursor slug. DSH agents run the session route; omit `model`, `provider`, and `reasoning_effort` unless the user pinned a route. See Models. |
| `readonly: true` | No readonly field. Say "do not edit files" in the prompt and check `git status` afterward. |
| `environment: "cloud"` | No cloud runners. Use a local `git worktree` when the step needs isolation; otherwise skip with the line. |
| `run_in_background: true` | Omit; DSH subagents run asynchronously by default. |
| `resume` | `send_message` to a continuable child, or paste the earlier result into a new child's brief. |
| `file_attachments` | List the absolute paths in the prompt. |
| Tools the child may use | Say it in the prompt; DSH subagents inherit the session's tools. |

## Models

| Cursor | DSH |
| --- | --- |
| `claude-<family>-<version>-<effort>[-fast]`, e.g. `claude-opus-5-5-xhigh-fast` | No equivalent. Omit the model override so the child runs the configured DSH route; say "running the session model". |
| A `gemini-*` or other non-Claude slug | Omit the model override and say so. |
| `auto` or `inherit-parent` | Omit the model override. |
| `~/.cursor/rules/pstack-models.mdc` role map | Not applicable: DSH has no per-user always-on rule file for this. Omit the role map and say it is unavailable. |

## Paths

| Cursor | DSH |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `<resourceBase>/<name>/` (from the skill catalog), or `$DSH_HOME/skills/<name>/`. |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | The installed bundle (this package); `package.json` is the manifest. |
| `.cursor/rules/*.mdc` | No `.mdc` rules. Use `AGENTS.md` (workspace) or a Host `systemPrompt` section. |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | `<pstack>/<path>` when that file exists; the bundle ships the skills and `docs/guide/`. Read the local copy, do not fetch. |
| Transcripts in `~/.cursor/projects/<slug>/agent-transcripts/` | DSH keeps session logs under `$DSH_HOME`; read the active session through the session APIs rather than globbing a JSONL path. If that is unavailable, use the `recall` skill's fallback. |

## Cursor-only features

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
| `make-bot-ui`, `ketchup-video`, `automate-me` | Not shipped in this port. Skip with the line. |

## The prompt bar

This bundle also adds a floating **Prompt bar** (bottom-right of the conversation, also on the new-session welcome page): pick a pstack
workflow prompt, insert it, then fill the placeholders. The prompts are
starting points, not replacements for the skill bodies.