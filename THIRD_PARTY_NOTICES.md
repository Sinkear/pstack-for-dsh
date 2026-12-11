# Third-party notices

This package is an **unofficial** DeepSeek Harness port of **pstack**.

## pstack

- Project: https://github.com/cursor/plugins/tree/main/pstack
- Author: Lauren Tan (https://github.com/poteto)
- Vendor: Cursor
- License: MIT (Copyright (c) 2026 Lauren Tan)
- Version vendored: 0.15.51
- Files derived: `skills/**` (SKILL.md bodies and resources, with one adapter line inserted per
  SKILL.md), `agents/poteto-agent.md`, `docs/guide/**` (as `docs/guide/**`),
  `docs/upstream-README.md` (upstream README), and the prompt examples used as the seed for
  `assets/prompts.json`.

The upstream MIT license text is retained verbatim in [LICENSE](LICENSE). No upstream logo or
trade dress is included; the icon in this package is original.

Changes made by this port: removal of five non-transferable skills (`statechart`, `make-bot-ui`,
`ketchup-video`, `automate-me`, `setup-pstack`), the adapter pointer line in each remaining
`SKILL.md`, and the DSH adapter document `docs/harness/dsh.md`. No skill body was rewritten.

## DeepSeek Harness

- Project: https://github.com/deepseek-ai/dsh
- License: see the DSH distribution. This package only uses DSH's public plugin and skill APIs.

## Trademarks

"pstack" refers to the upstream project and is used descriptively (nominative use). "DeepSeek"
and "DeepSeek Harness" are trademarks of their owners. This port is not affiliated with, endorsed
by, or sponsored by Lauren Tan, Cursor, or DeepSeek.