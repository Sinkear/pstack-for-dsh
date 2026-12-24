# Pstack for DSH

Unofficial engineering skill plugin for DeepSeek Harness: vendored
[pstack](https://github.com/cursor/plugins/tree/main/pstack) skills and Matt Pocock's promoted
[engineering skills](https://github.com/mattpocock/skills), a reusable prompt bar, and a
delegation tool. The engineering capability comes from **pstack + Matt Pocock**; this project is
not affiliated with Lauren Tan, Cursor, Matt Pocock, or DeepSeek.

## Bundle

- **Registers two bundled skill providers** via `@deepseek-ai/dsh-skill-filesystem` with
  `bundledSkillDir`:
  - `pstack-for-dsh-pstack` reads `skills/pstack/` (56 skills) and includes the normal project/user
    default skill roots.
  - `pstack-for-dsh-matt` reads `skills/matt/` (27 skills) with `includeDefaultRoots: false`, so
    default-root skills are not surfaced twice.
- **Adds**: a `Prompt` chip in `conversation.composer.dock` that appends one of 28
  curated prompts to the composer draft. On the new-session welcome page, where the dock is not
  rendered, the same chip appears in the composer toolbar (`conversation.input.right`).
- **Adds a tool**: `pstack_subagent`, which starts one child through the Host `spawn` provider
  and accepts an optional `provider` + `model` + `reasoning_effort` override for multi-model
  panels.
- **Adds no commands or session hooks.** Skills resolve lazily from `skills/pstack/` and
  `skills/matt/`; DSH scans each provider root one level deep.

## Skills

pstack's `/poteto-mode` routes a task to one of its 22 playbooks; `/how`, `/investigate`,
`/unslop`, `/deslop`, `/swarm`, `/longrun` and the rest are available from the `/` catalog.
They carry upstream's `disable-model-invocation: true`, so the model will not call them on its
own.

Matt's set is the upstream `engineering/` (20) plus `productivity/` (7) buckets. Default skills
such as `matt-tdd`, `code-review`, `diagnosing-bugs`, `codebase-design` and `domain-modeling`
are model-invocable and appear in the catalog; `grill-me`, `to-spec`, `to-tickets`, `implement`,
`implement-spec`, `ask-matt`, `retro`, `handoff` and others stay user-invoked. `tdd` and `teach`
collide with pstack's namespace and ship as `matt-tdd` / `matt-teach`; references inside the
vendored Markdown were rewritten.

Tool and path mappings for both sources are in `docs/harness/dsh.md`.

## Prompt bar

The prompt catalog lives in `assets/prompts.json` (7 categories, 28 prompts) and is inlined into
`client.js` by `scripts/build-client.mjs`. Choosing a prompt appends it to the draft; it does not
send, so placeholders can be filled first.

The **Mine** tab stores personal prompts under the browser key
`pstack-for-dsh.user-prompts.v1`: add, edit, delete, search, and export/import JSON. The 0.3.x
key kept the same name, so existing saved prompts are picked up unchanged. Development-era keys
`dsh-engineering-kit.user-prompts.v1` and `skills-for-dsh.user-prompts.v1` also migrate on first
load. Storage is device-local because the panel is a Client module with no Host route; export is
the migration path. Import validates the payload and assigns fresh ids.

User-facing guide: `docs/quickstart.md` (with diagrams in `docs/images/`). Skill guides:
`docs/guide/README.md` (pstack), `docs/upstream-matt-README.md` (Matt).

## Install

Plugins → Add plugin → choose this folder. Wait for `application: applied`, then reload.

0.4.0 keeps the npm package name `pstack-for-dsh` and the bundle id, so existing installs update
in place; no uninstall or re-add is required.

## Maintenance

Re-vendor from upstream checkouts:

```bash
node scripts/sync-pstack.mjs /path/to/cursor/plugins/pstack
node scripts/sync-matt.mjs /path/to/mattpocock/skills
node scripts/build-client.mjs
```

Versions vendored: pstack **0.15.51**; Matt **1.3.2**. See `docs/PROVENANCE.md`,
`docs/PROVENANCE-MATT.md`, and `THIRD_PARTY_NOTICES.md`.