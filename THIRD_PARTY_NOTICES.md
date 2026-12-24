# Third-party notices

This package is an **unofficial** DeepSeek Harness bundle of **pstack** and **Matt Pocock's
skills**.

## pstack

- Project: https://github.com/cursor/plugins/tree/main/pstack
- Author: Lauren Tan (https://github.com/poteto)
- Vendor: Cursor
- License: MIT (Copyright (c) 2026 Lauren Tan)
- Version vendored: 0.15.51
- Files derived: `skills/pstack/**` (SKILL.md bodies and resources, with one adapter line inserted
  per SKILL.md), `agents/poteto-agent.md`, `docs/guide/**` (as `docs/guide/**`),
  `docs/upstream-README.md` (upstream README), `docs/harness/claude-code.md`, and the prompt
  examples used as part of the seed for `assets/prompts.json`.

Changes made by this port: removal of four non-transferable skills (`make-bot-ui`,
`ketchup-video`, `automate-me`, `setup-pstack`), the adapter pointer line in each remaining
`SKILL.md`, a one-level link-root adjustment required by the `skills/pstack/` nesting, and the DSH
adapter document `docs/harness/dsh.md`. No skill body was rewritten.

## Matt Pocock's skills

- Project: https://github.com/mattpocock/skills
- Author: Matt Pocock
- License: MIT (Copyright (c) 2026 Matt Pocock)
- Version vendored: 1.3.2
- Files derived: `skills/matt/**` from the upstream `engineering/` and `productivity/` buckets
  (SKILL.md bodies and resources, with one adapter line inserted per SKILL.md), and
  `docs/upstream-matt-README.md` (upstream README). The prompt examples in the prompt bar's
  `matt` category are original to this bundle.

Changes made by this port: only the promoted `engineering/` and `productivity/` buckets are
copied (`misc/`, `in-progress/`, `deprecated/` are excluded, matching the upstream plugin); the
name clashes `tdd` → `matt-tdd` and `teach` → `matt-teach` are resolved across all copied
Markdown; an adapter pointer line is inserted into each `SKILL.md`; and the DSH adapter
`docs/harness/dsh.md` maps the Claude Code vocabulary. No other skill body was rewritten.

## Combined license text

The upstream MIT license terms are reproduced in [LICENSE](LICENSE) with both copyright notices.
No upstream logo or trade dress is included; the icon in this package is original.

## DeepSeek Harness

- Project: https://github.com/deepseek-ai/dsh
- License: see the DSH distribution. This package only uses DSH's public plugin and skill APIs.

## Trademarks

"pstack", "DeepSeek", and "DeepSeek Harness" are used descriptively or as trademarks of their
owners. This bundle is not affiliated with, endorsed by, or sponsored by Lauren Tan, Cursor,
Matt Pocock, or DeepSeek.