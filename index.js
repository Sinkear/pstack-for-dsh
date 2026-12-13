/**
 * Host half of the pstack-for-dsh bundle.
 *
 * Skills are registered by the bundle patch through
 * `@deepseek-ai/dsh-skill-filesystem`. This entry adds `pstack_subagent`, a
 * thin delegation tool with optional model routing for pstack's multi-model
 * review workflows. The Client half (the prompt bar) lives in `client.js`.
 */
import { createPstackSubagentTool } from './subagent.js';

export const name = 'pstack-for-dsh';
export const inject = ['tools', 'subagents'];

export function apply(ctx) {
  ctx.tools.register(createPstackSubagentTool(ctx));
}