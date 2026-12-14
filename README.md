# Pstack for DSH

**Unofficial port.** [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan
([@poteto](https://github.com/poteto)) is a rigorous, opinionated way to drive coding agents:
plain-markdown skills, 22 playbooks, 24 principles, multi-agent review panels. This bundle makes
it usable in [DeepSeek Harness](https://github.com/deepseek-ai/dsh) — the skills work on DSH's
subagent, todo and session model — and adds two small conveniences: a reusable **prompt bar**
and the `pstack_subagent` delegation tool.

Not affiliated with or endorsed by Lauren Tan or Cursor. Ported under the MIT license of the
upstream project; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## What you get

| Piece | Where | What it does |
| --- | --- | --- |
| pstack skills (56) | catalog, provider `pstack-for-dsh` | `poteto-mode`, the 22 playbooks, 24 principles, and the workflow skills |
| `/poteto-mode` router | skill `poteto-mode` | routes a request to the matching playbook and drives it step by step |
| Subagent defaults | `agents/poteto-agent.md` | the worker prompt pstack uses for delegated tasks |
| `pstack_subagent` tool | tool registry | starts one child through the Host `spawn` provider, with an optional `provider` + `model` override for review panels |
| DSH adapter | `docs/harness/dsh.md` | maps Cursor/Claude Code tool names onto DSH (`Task`→subagent, `AskQuestion`→`ask_user_question`, …) |
| Prompt bar | `pstack` chip in the composer (also on the new-session page) | 21 curated prompts across 6 categories, plus your own saved prompts; click to append to the draft |

Skills are **not** model-invocable by default — that is upstream's policy, and it keeps the
catalog small. Type `/` and pick a skill (for example `/poteto-mode`, `/how`, `/investigate`),
or type `/poteto-mode <task>` directly.

Prompt illustrations: click the `pstack` chip in the composer, search or pick a category,
press **Insert**, then replace the `<…>` placeholders and send. The **Mine** tab stores your own
prompts in this browser (add, edit, delete, export/import).

## Guide

- **[DSH 快速上手（带图）](docs/quickstart.md)** — install, verify loading, the prompt bar, one
  task end to end, troubleshooting.
- [The pstack guide](docs/guide/README.md) — the upstream ten-part operating guide:
  [01 setup](docs/guide/01-setup.md) · [02 `/poteto-mode`](docs/guide/02-poteto-mode.md) ·
  [03 understand](docs/guide/03-understand.md) · [04 design](docs/guide/04-design.md) ·
  [05 build & clean](docs/guide/05-build-and-clean.md) · [06 verify & ship](docs/guide/06-verify-and-ship.md) ·
  [07 overnight](docs/guide/07-overnight.md) · [08 principles](docs/guide/08-principles.md) ·
  [09 make it yours](docs/guide/09-make-it-yours.md) · [10 recipes](docs/guide/10-recipes-and-pitfalls.md).
- [DSH adapter](docs/harness/dsh.md) — tool, model and field mapping from Cursor/Claude Code.
- [Provenance](docs/PROVENANCE.md) — upstream version, commit and per-file checksums.

## Install (local checkout)

1. Open DSH, go to **Plugins → Add plugin**, and choose this folder (or the tarball path).
2. Approve the install. Wait for `application: applied`.
3. Reload the page. The chip loads as a Client module, so a plain refresh is
   enough after an update; the first install into a running Host may need a
   `dsh web` restart before the module graph includes it.
4. Type `/` in the composer: `poteto-mode` and the ported skills should be listed.

The bundle registers a bundled-skill provider through `@deepseek-ai/dsh-skill-filesystem`
(`bundledSkillDir`), so skills resolve from this package's `skills/` directory on both linked
checkouts and npm installs. It adds no tools, no commands and no session hooks.

To uninstall: **Plugins → Installed → Pstack for DSH → Remove**.

## Install (npm)

The bundle is published as [`pstack-for-dsh`](https://www.npmjs.com/package/pstack-for-dsh):
Plugins → Add plugin → `pstack-for-dsh`, then reload.

## Working on the port

```bash
node scripts/sync-upstream.mjs /path/to/cursor/plugins/pstack   # re-vendor skills + docs
node scripts/build-client.mjs                                   # rebuild client.js from prompts.json
```

`scripts/sync-upstream.mjs` copies the upstream skill set (minus the five ports that make no
sense on DSH — `statechart`, `make-bot-ui`, `ketchup-video`, `automate-me`, `setup-pstack`) and
inserts one adapter line into each `SKILL.md`, exactly the way upstream patches its own
Claude Code harness. Skill bodies stay verbatim, so the next upstream release is a re-run and a
diff review rather than a merge.

Upstream version currently vendored: **0.15.51**. Provenance and per-file checksums:
[docs/PROVENANCE.md](docs/PROVENANCE.md).

## Layout

```
index.js                  Host half (no runtime behaviour)
cordis.patch.yml          bundle patch: registers the bundled-skill filesystem provider
skills/                   vendored pstack skills (56), bodies verbatim + adapter line
agents/poteto-agent.md    subagent worker prompt
docs/harness/dsh.md       DeepSeek Harness adapter (tool/model/field mapping)
docs/guide/               upstream operating docs
assets/prompts.json       21 curated prompts (single source of truth)
(localStorage)            your own prompts, via the panel's Mine tab
client.template.js        prompt-bar source; client.js is generated from it
scripts/build-client.mjs  inlines prompts.json into client.js
scripts/sync-upstream.mjs re-vendors skills from an upstream checkout
```

## License

MIT. Vendored content © 2026 Lauren Tan, MIT — retained in [LICENSE](LICENSE) and itemised in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).