# Pstack for DSH

Unofficial port of [pstack](https://github.com/cursor/plugins/tree/main/pstack) with a reusable
prompt bar. Not affiliated with Lauren Tan, Cursor, or DeepSeek.

## Bundle

- **Registers**: a bundled skill provider named `pstack-for-dsh` (56 skills), via
  `@deepseek-ai/dsh-skill-filesystem` with `bundledSkillDir`.
- **Adds**: a `pstack` chip in `conversation.composer.dock` that appends one of 21 curated
  prompts to the composer draft. On the new-session welcome page, where the dock is not
  rendered, the same chip appears in the composer toolbar (`conversation.input.right`).
- **Adds a tool**: `pstack_subagent`, which starts one child through the Host `spawn` provider and
  accepts an optional `provider` + `model` + `reasoning_effort` override for multi-model panels.
- **Adds no commands or session hooks.** Skills resolve lazily from `skills/`.

## Skills

`/poteto-mode` routes a task to one of 22 playbooks; `/how`, `/investigate`, `/unslop`, `/deslop`, `/swarm`, `/longrun` and the rest are available from the `/` catalog. Skills carry
upstream's `disable-model-invocation: true`, so the model will not call them on its own.

## Prompt bar

The prompt catalog lives in `assets/prompts.json` (6 categories, 21 prompts) and is inlined into
`client.js` by `scripts/build-client.mjs`. Choosing a prompt appends it to the draft; it does not
send, so placeholders can be filled first.

The **Mine** tab stores personal prompts under the browser key
`pstack-for-dsh.user-prompts.v1`: add, edit, delete, search, and export/import JSON. Storage is
device-local because the panel is a Client module with no Host route; export is the migration
path. Import validates the payload and assigns fresh ids.

User-facing guide: `docs/quickstart.md` (with diagrams in `docs/images/`). Upstream guide index: `docs/guide/README.md`.

## Install

Plugins → Add plugin → choose this folder. Wait for `application: applied`, then reload.

## Maintenance

Re-vendor from an upstream checkout:

```bash
node scripts/sync-upstream.mjs /path/to/cursor/plugins/pstack
node scripts/build-client.mjs
```

Upstream version vendored: 0.15.51. See `docs/PROVENANCE.md` and `THIRD_PARTY_NOTICES.md`.