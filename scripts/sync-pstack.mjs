#!/usr/bin/env node
/**
 * Sync the vendored pstack skills from an upstream checkout.
 *
 * Usage:
 *   node scripts/sync-pstack.mjs <upstream-pstack-dir>
 *
 * The upstream dir is the `pstack/` folder of github.com/cursor/plugins
 * (the folder that holds `skills/`, `docs/`, `agents/`, `LICENSE`).
 *
 * What it does:
 *   1. Copies every top-level upstream `skills/<name>/` except the excluded
 *      list into `skills/pstack/<name>/`.
 *   2. Raises repo-root links in copied Markdown by one level, because the
 *      skills now live one directory deeper than they do upstream.
 *   3. Inserts the one-line DSH adapter pointer into each SKILL.md, matching
 *      upstream's own harness-tree convention (one inserted line, no rewrite).
 *   4. Copies `agents/`, `docs/guide/`, `docs/harness/claude-code.md`, and the
 *      upstream README as `docs/upstream-README.md`.
 *   5. Writes `docs/PROVENANCE.md` with the upstream version and commit.
 *
 * The combined root LICENSE and `assets/prompts.json` are curated by hand and
 * are never regenerated here.
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TARGET_GROUP = 'pstack';
const EXCLUDED = new Set([
  'make-bot-ui',
  'ketchup-video',
  'automate-me',
  'setup-pstack',
]);
const ADAPTER_LINE =
  'In DeepSeek Harness, read [the DeepSeek Harness adapter](../../../docs/harness/dsh.md) once per session before you follow this skill.';

async function walkMarkdown(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walkMarkdown(path)));
    else if (entry.name.endsWith('.md')) found.push(path);
  }
  return found;
}

const upstream = process.argv[2];
if (upstream === undefined) {
  console.error('usage: node scripts/sync-pstack.mjs <upstream-pstack-dir>');
  process.exit(2);
}
const upstreamRoot = resolve(upstream);
const upstreamSkills = join(upstreamRoot, 'skills');
const entries = await readdir(upstreamSkills, { withFileTypes: true });
const skillNames = entries
  .filter(entry => entry.isDirectory() && !EXCLUDED.has(entry.name))
  .map(entry => entry.name)
  .sort();

const targetSkills = join(ROOT, 'skills', TARGET_GROUP);
await rm(targetSkills, { recursive: true, force: true });
await mkdir(targetSkills, { recursive: true });
const inserted = [];
const rewroteLinks = [];
const skippedNoFrontmatter = [];
for (const name of skillNames) {
  const from = join(upstreamSkills, name);
  const to = join(targetSkills, name);
  await cp(from, to, { recursive: true });
  for (const markdown of await walkMarkdown(to)) {
    const original = await readFile(markdown, 'utf8');
    const rewritten = original.replaceAll('](../../', '](../../../');
    if (rewritten !== original) {
      await writeFile(markdown, rewritten, 'utf8');
      rewroteLinks.push(markdown);
    }
  }
  const skillFile = join(to, 'SKILL.md');
  let text;
  try {
    text = await readFile(skillFile, 'utf8');
  } catch {
    skippedNoFrontmatter.push(name);
    continue;
  }
  if (text.includes(ADAPTER_LINE)) continue;
  const closing = text.indexOf('\n---', 4);
  if (!text.startsWith('---\n') || closing === -1) {
    skippedNoFrontmatter.push(name);
    continue;
  }
  const end = closing + 4; // include the closing `---`
  const rest = text.slice(end).replace(/^\n+/, '');
  const patched = `${text.slice(0, end)}\n\n${ADAPTER_LINE}\n\n${rest}`;
  await writeFile(skillFile, patched, 'utf8');
  inserted.push(name);
}

await cp(join(upstreamRoot, 'agents'), join(ROOT, 'agents'), { recursive: true });
await rm(join(ROOT, 'docs', 'guide'), { recursive: true, force: true });
await cp(join(upstreamRoot, 'docs', 'guide'), join(ROOT, 'docs', 'guide'), { recursive: true });
await cp(
  join(upstreamRoot, 'docs', 'harness', 'claude-code.md'),
  join(ROOT, 'docs', 'harness', 'claude-code.md'),
);
await cp(join(upstreamRoot, 'README.md'), join(ROOT, 'docs', 'upstream-README.md'));

const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const upstreamManifest = await readJson(join(upstreamRoot, '.cursor-plugin', 'plugin.json'));
let commit = 'unknown';
try {
  commit = execFileSync('git', ['-C', upstreamRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
} catch {
  // The tarball has no git metadata; keep the placeholder.
}

await writeFile(
  join(ROOT, 'docs', 'PROVENANCE.md'),
  `# Provenance\n\n` +
    `This file covers the pstack source. Matt Pocock's skills have their own\n` +
    `provenance in [PROVENANCE-MATT.md](./PROVENANCE-MATT.md).\n\n` +
    `- Upstream: \`cursor/plugins\` → \`pstack/\`\n` +
    `- Upstream version: ${upstreamManifest.version}\n` +
    `- Upstream commit: \`${commit}\`\n` +
    `- Upstream author: ${upstreamManifest.author?.name ?? 'unknown'}\n` +
    `- License: ${upstreamManifest.license ?? 'MIT'}\n` +
    `- Synced by: \`scripts/sync-pstack.mjs\`\n` +
    `- Installed at: \`skills/pstack/\`\n\n` +
    `Excluded upstream skills: ${[...EXCLUDED].sort().join(', ')}.\n\n` +
    `Copied support files: \`agents/\`, \`docs/guide/\`, \`docs/upstream-README.md\`, and\n` +
    `\`docs/harness/claude-code.md\` (as the upstream harness reference). The root\n` +
    `\`LICENSE\` is a combined notice and is not overwritten by this script.\n`,
  'utf8',
);

console.log(
  `synced ${skillNames.length} pstack skills (adapter line inserted in ${inserted.length}; link-root rewrites in ${rewroteLinks.length} files)`,
);
if (skippedNoFrontmatter.length > 0) console.log(`no frontmatter, left unpatched: ${skippedNoFrontmatter.join(', ')}`);