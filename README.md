# Pstack for DSH

An engineering skill plugin for [DeepSeek Harness](https://github.com/deepseek-ai/dsh):
engineering skills and workflows from **pstack + Matt Pocock**, plus a reusable **prompt bar**
and multi-model delegation.

- **[pstack](https://github.com/cursor/plugins/tree/main/pstack)** by Lauren Tan
  ([@poteto](https://github.com/poteto)) — 56 skills: a rigorous, opinionated way to drive
  coding agents, with playbooks, principles and multi-agent review panels.
- **[Matt Pocock's skills](https://github.com/mattpocock/skills)** — 27 promoted engineering
  and productivity skills: `grill-me`, `to-spec`, `to-tickets`, `implement`, `matt-tdd`,
  `code-review`, `diagnosing-bugs`, `codebase-design`, `retro`, `handoff` and more.

**Unofficial port.** Not affiliated with or endorsed by Lauren Tan, Cursor, Matt Pocock, or
DeepSeek. Ported and vendored under the upstream MIT licenses; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## What you get

| Piece | Where | What it does |
| --- | --- | --- |
| pstack skills (56) | catalog, provider `pstack-for-dsh-pstack` | `poteto-mode`, the 22 playbooks, 24 principles, and the workflow skills |
| Matt Pocock skills (27) | catalog, provider `pstack-for-dsh-matt` | the upstream promoted `engineering/` and `productivity/` skill set |
| `/poteto-mode` router | skill `poteto-mode` | routes a request to the matching playbook and drives it step by step |
| Subagent defaults | `agents/poteto-agent.md` | the worker prompt pstack uses for delegated tasks |
| `pstack_subagent` tool | tool registry | starts one child through the Host `spawn` provider, with an optional `provider` + `model` + `reasoning_effort` override for review panels |
| DSH adapter | `docs/harness/dsh.md` | maps Cursor/Claude Code tool names onto DSH (`Task`→subagent, `AskQuestion`→`ask_user_question`, `Skill`→`skill` or a local read, …) for both skill sources |
| Prompt bar | the **Prompt** chip in the composer (also on the new-session page) | 28 curated prompts across 7 categories (including 7 Matt workflows), plus your own saved prompts; click to append to the draft |

`tdd` and `teach` collide with names in Matt's set, so those two ship as `matt-tdd` and
`matt-teach`. All references inside the vendored Matt skills point at the final names. Every
pstack skill name is unchanged.

Invocation differs by source, and the skill catalog enforces it:

- **pstack skills** carry upstream's `disable-model-invocation: true`; the model will not call
  them on its own. Type `/` and pick a skill (for example `/poteto-mode`, `/how`,
  `/investigate`), or type `/poteto-mode <task>` directly.
- **Matt skills** follow upstream: the default skills (for example `matt-tdd`, `code-review`,
  `diagnosing-bugs`) can be loaded by the model, while `grill-me`, `to-spec`, `to-tickets`,
  `implement`, `ask-matt`, `retro`, `handoff` and others stay user-invoked. Type `/name` for any
  user-invoked skill.

Prompt illustrations: click the **Prompt** chip in the composer, search or pick a
category, press **Insert**, then replace the `<…>` placeholders and send. The **Mine** tab
stores your own prompts in this browser under `pstack-for-dsh.user-prompts.v1` (add, edit,
delete, export/import).

## Guide

- **[DSH 快速上手（带图）](docs/quickstart.md)** — install, verify loading, the prompt bar, one
  task end to end, troubleshooting.
- **[工程 skill 的 blog（带汇总图）](docs/blog/pstack-engineering-report.html)** — pstack × Matt
  Pocock 两套方法按任务生命周期重组：把需求问清，把验证做硬，把纠错变成环境改进。
- [The pstack guide](docs/guide/README.md) — the upstream ten-part operating guide:
  [01 setup](docs/guide/01-setup.md) · [02 `/poteto-mode`](docs/guide/02-poteto-mode.md) ·
  [03 understand](docs/guide/03-understand.md) · [04 design](docs/guide/04-design.md) ·
  [05 build & clean](docs/guide/05-build-and-clean.md) · [06 verify & ship](docs/guide/06-verify-and-ship.md) ·
  [07 overnight](docs/guide/07-overnight.md) · [08 principles](docs/guide/08-principles.md) ·
  [09 make it yours](docs/guide/09-make-it-yours.md) · [10 recipes](docs/guide/10-recipes-and-pitfalls.md).
- [Matt Pocock's upstream README](docs/upstream-matt-README.md) — the source guide for the Matt
  skills, including which buckets are promoted.
- [DSH adapter](docs/harness/dsh.md) — tool, model and field mapping from Cursor/Claude Code.
- [pstack provenance](docs/PROVENANCE.md) and [Matt provenance](docs/PROVENANCE-MATT.md) —
  upstream version and commit for each source.

## Install (local checkout)

1. Open DSH, go to **Plugins → Add plugin**, and choose this folder (or the tarball path).
2. Approve the install. Wait for `application: applied`.
3. Reload the page. The chip loads as a Client module, so a plain refresh is
   enough after an update; the first install into a running Host may need a
   `dsh web` restart before the module graph includes it.
4. Type `/` in the composer: `poteto-mode`, `matt-tdd` and the rest should be listed.

The bundle registers two bundled-skill providers through `@deepseek-ai/dsh-skill-filesystem`
(`bundledSkillDir` for `skills/pstack` and `skills/matt`), so skills resolve from this
package's own tree on both linked checkouts and npm installs. It also adds the
`pstack_subagent` tool and the prompt bar. It adds no commands and no session hooks.

To uninstall: **Plugins → Installed → Pstack for DSH → Remove**.

## Install (npm)

The package name is `pstack-for-dsh`. Once the new version is published: Plugins → Add plugin →
`pstack-for-dsh`, then reload. Existing installs update in place under the same package name.

## Upgrading from 0.3.x

0.4.0 keeps the npm package name `pstack-for-dsh` and the bundle id, so existing installs
receive it as an in-place update. It adds Matt Pocock's 27 engineering skills through a second
skill provider, expands the prompt catalog, and keeps the prompt-bar storage key unchanged. No
uninstall or re-add is needed.

- If the new skills or prompt-bar ids do not appear after updating, reload the page; a running
  Host may need one `dsh web` restart to rebuild its skill providers and Client module graph.
- Personal prompts stay in the same `pstack-for-dsh.user-prompts.v1` browser key.

## Working on the bundle

```bash
node scripts/sync-pstack.mjs /path/to/cursor/plugins/pstack   # re-vendor pstack skills + docs
node scripts/sync-matt.mjs /path/to/mattpocock/skills          # re-vendor Matt skills
node scripts/build-client.mjs                                  # rebuild client.js from prompts.json
```

Both sync scripts copy the upstream skill bodies, insert one adapter line into each `SKILL.md`
(pointing at [docs/harness/dsh.md](docs/harness/dsh.md)), and write provenance. pstack bodies
stay verbatim except for raising repo-root links one level (skills now live one directory
deeper); Matt bodies stay verbatim except for the two renamed references. The next upstream
release is therefore a re-run and a diff review rather than a merge.

- pstack source: `cursor/plugins` → `pstack/`; version **0.15.51**. Excluded upstream skills:
  `automate-me`, `ketchup-video`, `make-bot-ui`, `setup-pstack`. `statechart` is included.
- Matt source: `mattpocock/skills`; version **1.3.2**. Only the promoted `engineering/` (20) and
  `productivity/` (7) buckets are shipped; `misc/`, `in-progress/` and `deprecated/` are not
  copied, matching the upstream plugin.

Provenance: [docs/PROVENANCE.md](docs/PROVENANCE.md) and
[docs/PROVENANCE-MATT.md](docs/PROVENANCE-MATT.md).

## Layout

```
index.js                  Host half (registers pstack_subagent)
subagent.js               the delegation tool implementation
cordis.patch.yml          bundle patch: two bundled-skill providers + package root row
skills/pstack/            vendored pstack skills (56), bodies verbatim + adapter line
skills/matt/              vendored Matt skills (27), bodies mostly verbatim + adapter line
agents/poteto-agent.md    subagent worker prompt
docs/harness/dsh.md       DeepSeek Harness adapter for both skill sources
docs/guide/               upstream pstack operating docs
docs/upstream-README.md   upstream pstack README (provenance copy)
docs/upstream-matt-README.md  upstream Matt README (provenance copy)
docs/DETAIL.md            plugin detail page
docs/quickstart.md        DSH quickstart (Chinese, with diagrams)
docs/blog/                工程 skill 的 blog (pstack × Matt overview, Chinese)
assets/prompts.json       28 curated prompts (single source of truth)
(localStorage)            your own prompts, via the panel's Mine tab
client.template.js        prompt-bar source; client.js is generated from it
scripts/build-client.mjs  inlines prompts.json into client.js
scripts/sync-pstack.mjs   re-vendors pstack from an upstream checkout
scripts/sync-matt.mjs     re-vendors Matt's promoted skills
```

## License

MIT. Vendored content © 2026 Lauren Tan and © 2026 Matt Pocock, each under MIT — retained in
[LICENSE](LICENSE) and itemised in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).