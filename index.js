/**
 * Host half of the pstack-for-dsh bundle.
 *
 * The skills are registered by the bundle patch through
 * `@deepseek-ai/dsh-skill-filesystem`, so the Host side needs no runtime
 * behavior of its own. The Client half (the prompt bar) lives in `client.js`.
 */
export function apply() {}