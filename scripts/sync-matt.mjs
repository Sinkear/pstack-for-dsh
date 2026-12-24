#!/usr/bin/env node
/**
 * Sync Matt Pocock's promoted engineering and productivity skills.
 *
 * Usage:
 *   node scripts/sync-matt.mjs <upstream-mattpocock-skills-dir>
 *
 * Upstream: https://github.com/mattpocock/skills
 * Source:   the `skills/engineering/` and `skills/productivity/` buckets only.
 *           `skills/misc/`, `skills/in-progress/`, and `skills/deprecated/`
 *           are not part of the promoted skill set and are not copied.
 *
 * What it does:
 *   1. Copies each promoted `skills/<bucket>/<name>/` into
 *      `skills/matt/<final-name>/`, resolving the two name clashes with the
 *      existing pstack skills: `tdd` → `matt-tdd`, `teach` → `matt-teach`.
 *   2. Rewrites references to those renamed skills inside the copied Markdown.
 *   3. Inserts the one-line DSH adapter pointer into each SKILL.md.
 *   4. Copies the upstream README as `docs/upstream-matt-README.md` and writes
 *      `docs/PROVENANCE-MATT.md`.
 *
 * The combined root LICENSE and `assets/prompts.json` are curated by hand and
 * are never regenerated here.
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TARGET_GROUP = 'matt';
const PROMOTED_BUCKETS = ['engineering', 'productivity'];
/** Existing pstack skill names that Matt's promoted set would otherwise collide with. */
const RENAMES = new Map([
  ['tdd', 'matt-tdd'],
  ['teach', 'matt-teach'],
]);
const ADAPTER_LINE =
  'In DeepSeek Harness, read [the DeepSeek Harness adapter](../../../docs/harness/dsh.md) once per session before you follow this skill.';

async function walkFiles(dir, predicate) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walkFiles(path, predicate)));
    else if (predicate(entry.name)) found.push(path);
  }
  return found;
}

/** Rewrite only unambiguous references to the two renamed skills. */
function rewriteRenamedSkillRefs(text) {
  return text
    .replace(/^name: tdd$/m, 'name: matt-tdd')
    .replace(/^name: teach$/m, 'name: matt-teach')
    .replaceAll('/tdd', '/matt-tdd')
    .replaceAll('/teach', '/matt-teach')
    .replaceAll('Skill tool with "tdd"', 'Skill tool with "matt-tdd"')
    .replaceAll('Skill tool with `tdd`', 'Skill tool with `matt-tdd`')
    .replaceAll('Skill tool with "teach"', 'Skill tool with "matt-teach"')
    .replaceAll('Skill tool with `teach`', 'Skill tool with `matt-teach`');
}

const upstream = process.argv[2];
if (upstream === undefined) {
  console.error('usage: node scripts/sync-matt.mjs <upstream-mattpocock-skills-dir>');
  process.exit(2);
}
const upstreamRoot = resolve(upstream);
const upstreamSkills = join(upstreamRoot, 'skills');
const pstackNames = new Set(
  (await readdir(join(ROOT, 'skills', 'pstack'), { withFileTypes: true }))
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name),
);

const planned = [];
for (const bucket of PROMOTED_BUCKETS) {
  const entries = await readdir(join(upstreamSkills, bucket), { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const finalName = RENAMES.get(entry.name) ?? entry.name;
    if (pstackNames.has(finalName)) {
      throw new Error(
        `Matt skill "${entry.name}" would collide with pstack skill "${finalName}"; add it to RENAMES in scripts/sync-matt.mjs`,
      );
    }
    planned.push({ bucket, upstreamName: entry.name, finalName });
  }
}
planned.sort((a, b) => a.finalName.localeCompare(b.finalName));

const targetSkills = join(ROOT, 'skills', TARGET_GROUP);
await rm(targetSkills, { recursive: true, force: true });
await mkdir(targetSkills, { recursive: true });
const inserted = [];
const rewritten = [];
const skippedNoFrontmatter = [];
for (const { bucket, upstreamName, finalName } of planned) {
  const from = join(upstreamSkills, bucket, upstreamName);
  const to = join(targetSkills, finalName);
  await cp(from, to, { recursive: true });
  for (const file of await walkFiles(to, name => name.endsWith('.md'))) {
    const original = await readFile(file, 'utf8');
    const updated = rewriteRenamedSkillRefs(original);
    if (updated !== original) {
      await writeFile(file, updated, 'utf8');
      rewritten.push(file.slice(ROOT.length + 1));
    }
  }
  const skillFile = join(to, 'SKILL.md');
  let text;
  try {
    text = await readFile(skillFile, 'utf8');
  } catch {
    skippedNoFrontmatter.push(finalName);
    continue;
  }
  if (text.includes(ADAPTER_LINE)) continue;
  const closing = text.indexOf('\n---', 4);
  if (!text.startsWith('---\n') || closing === -1) {
    skippedNoFrontmatter.push(finalName);
    continue;
  }
  const end = closing + 4; // include the closing `---`
  const rest = text.slice(end).replace(/^\n+/, '');
  const patched = `${text.slice(0, end)}\n\n${ADAPTER_LINE}\n\n${rest}`;
  await writeFile(skillFile, patched, 'utf8');
  inserted.push(finalName);
}

await cp(join(upstreamRoot, 'README.md'), join(ROOT, 'docs', 'upstream-matt-README.md'));

const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const upstreamManifest = await readJson(join(upstreamRoot, 'package.json'));
let commit = 'unknown';
try {
  commit = execFileSync('git', ['-C', upstreamRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
} catch {
  // The tarball has no git metadata; keep the placeholder.
}

await writeFile(
  join(ROOT, 'docs', 'PROVENANCE-MATT.md'),
  `# Provenance: Matt Pocock's skills\n\n` +
    `This file covers the Matt Pocock source. pstack's vendored copy has its own\n` +
    `provenance in [PROVENANCE.md](./PROVENANCE.md).\n\n` +
    `- Upstream: \`mattpocock/skills\` — https://github.com/mattpocock/skills\n` +
    `- Upstream version: ${upstreamManifest.version}\n` +
    `- Upstream commit: \`${commit}\`\n` +
    `- Upstream author: Matt Pocock\n` +
    `- License: ${upstreamManifest.license ?? 'MIT'}\n` +
    `- Synced by: \`scripts/sync-matt.mjs\`\n` +
    `- Installed at: \`skills/matt/\`\n\n` +
    `Included upstream buckets: ${PROMOTED_BUCKETS.join(', ')}.\n` +
    `Excluded upstream buckets: misc, in-progress, deprecated (upstream does not ship\n` +
    `them in its plugin either).\n\n` +
    `Name clashes with pstack: ${[...RENAMES].map(([from, to]) => `\`${from}\` → \`${to}\``).join(', ')}.\n` +
    `All references inside the copied Markdown were rewritten to the final names.\n` +
    `The upstream README is kept at \`docs/upstream-matt-README.md\`.\n\n` +
    `The root \`LICENSE\` is a combined notice and is not overwritten by this script.\n`,
  'utf8',
);

console.log(
  `synced ${planned.length} Matt skills (adapter line inserted in ${inserted.length}; renamed refs rewritten in ${rewritten.length} files)`,
);
if (skippedNoFrontmatter.length > 0) console.log(`no frontmatter, left unpatched: ${skippedNoFrontmatter.join(', ')}`);