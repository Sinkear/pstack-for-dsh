#!/usr/bin/env node
/**
 * Build `client.js` from `client.template.js` and `assets/prompts.json`.
 *
 * The Client module is plain browser JavaScript with no bundler; the prompt
 * catalog is injected so the two curated sources stay in one place.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const template = await readFile(resolve(ROOT, 'client.template.js'), 'utf8');
const prompts = JSON.parse(await readFile(resolve(ROOT, 'assets/prompts.json'), 'utf8'));

const marker = '/* __PROMPTS__ */ { categories: [] }';
if (!template.includes(marker)) throw new Error('client.template.js is missing the __PROMPTS__ marker');

const inline = `/* __PROMPTS__ */ ${JSON.stringify(prompts)}`;
const out = template.replace(marker, inline);

// Parse once so a syntax slip fails here, not in the browser.
new Function(out);
await writeFile(resolve(ROOT, 'client.js'), out, 'utf8');

const count = prompts.categories.reduce((sum, category) => sum + category.items.length, 0);
console.log(`client.js built: ${prompts.categories.length} categories, ${count} prompts, ${out.length} bytes`);