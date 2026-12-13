/**
 * Host half: `pstack_subagent` tool.
 *
 * A thin delegation tool for pstack's multi-model workflows. It starts one
 * child through the Host's in-process `spawn` subagent provider, optionally
 * overriding the child route (`provider` + `model` + `reasoning_effort`) so
 * review panels can use a different model than the parent.
 *
 * The tool deliberately mirrors the shape of pstack's upstream `subagent`
 * call so the ported playbooks keep working with an explicit tool name.
 */

const TOOL_NAME = 'pstack_subagent';
const PROVIDER_NAME = 'spawn';
const MAX_DEPTH_FALLBACK = 1;

const DESCRIPTION = [
  'Delegate self-contained work to one subagent, with an optional model override.',
  '',
  'Pass `description` and `prompt`. Pass `provider` and `model` together, plus an optional `reasoning_effort` token the model advertises, to override the child route; omit both to inherit the parent route.',
  '',
  'One call starts one child. Fan out by calling this tool several times in one message; each call is independent.',
  '',
  'Results arrive as a completion notice; do not poll. Use this instead of the built-in `subagent` tool in pstack workflows that name `pstack_subagent`.',
].join('\n');

function stringArg(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

function parseArgs(raw) {
  const record = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const description = stringArg(record.description);
  const prompt = typeof record.prompt === 'string' && record.prompt.trim() !== '' ? record.prompt : null;
  if (description === null) throw new Error('pstack_subagent: description is required');
  if (prompt === null) throw new Error('pstack_subagent: prompt is required');

  const name = stringArg(record.name);
  if (name !== null && (!/^[a-z][a-z0-9-]{0,31}$/.test(name) || name === 'lead')) {
    throw new Error('pstack_subagent: name must be 1-32 lower-case letters, digits or hyphens, start with a letter, and not be "lead"');
  }

  const provider = stringArg(record.provider);
  const model = stringArg(record.model);
  const reasoningEffort = stringArg(record.reasoning_effort);
  if ((provider === null) !== (model === null)) {
    throw new Error('pstack_subagent: pass provider and model together, or omit both');
  }
  if (reasoningEffort !== null && provider === null) {
    throw new Error('pstack_subagent: reasoning_effort requires provider and model');
  }

  const maxDepth = record.maxDepth;
  if (maxDepth !== undefined && maxDepth !== null && (!Number.isSafeInteger(maxDepth) || maxDepth < 1)) {
    throw new Error('pstack_subagent: maxDepth must be a positive integer');
  }

  const agentOptions =
    provider !== null
      ? { provider, model, ...(reasoningEffort === null ? {} : { reasoningEffort }) }
      : undefined;

  return {
    description,
    prompt,
    name,
    agentOptions,
    maxDepth: typeof maxDepth === 'number' ? maxDepth : undefined,
  };
}

/** Build the model-facing tool definition for one Host context. */
export function createPstackSubagentTool(ctx) {
  return {
    name: TOOL_NAME,
    environment: 'independent',
    description: DESCRIPTION,
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        description: {
          type: 'string',
          description: 'A short 3-5 word description of the delegated task, for display.',
        },
        prompt: {
          type: 'string',
          description:
            "The complete, self-contained task for the subagent. It does not share this conversation's context, so include everything it needs.",
        },
        name: {
          type: ['string', 'null'],
          description:
            'Optional subagent name, unique among the parent\'s children; lets list_agents and send_message address it by name.',
        },
        provider: {
          type: ['string', 'null'],
          description:
            'Optional model provider; pass together with `model` to override the child route, or omit both to inherit the parent route.',
        },
        model: {
          type: ['string', 'null'],
          description:
            'Optional model id; pass together with `provider` to override the child route, or omit both to inherit the parent route.',
        },
        reasoning_effort: {
          type: ['string', 'null'],
          description:
            'Optional advertised reasoning-effort token; requires `provider` and `model`. Omit to use the target model default.',
        },
        maxDepth: {
          type: ['integer', 'null'],
          minimum: 1,
          description: 'Optional delegation-depth cap. Omit to leave the Host default.',
        },
      },
      required: ['description', 'prompt'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          kind: { type: 'string', const: 'activation' },
          name: { type: 'string' },
        },
        required: ['kind', 'name'],
      },
      render: result => [{ type: 'text', text: `started subagent ${result.name}` }],
    },
    isConcurrencySafe: () => true,
    async execute(rawArgs, exec) {
      if (exec.agent === undefined || exec.agent === null) {
        throw new Error('pstack_subagent requires a calling agent');
      }
      const args = parseArgs(rawArgs);
      const provider = ctx.subagents.getProvider(PROVIDER_NAME);
      if (provider === undefined) {
        throw new Error(`pstack_subagent: subagent provider "${PROVIDER_NAME}" is not registered`);
      }
      if (args.agentOptions !== undefined && !provider.capabilities?.agentOptions) {
        throw new Error(`pstack_subagent: provider "${PROVIDER_NAME}" does not support model overrides`);
      }

      const started = await ctx.subagents.startActivation({
        provider: PROVIDER_NAME,
        label: args.description,
        signal: exec.signal,
        delivery: 'parent',
        prompt: [{ type: 'text', text: args.prompt }],
        parent: exec.agent,
        ...(args.agentOptions === undefined ? {} : { agentOptions: args.agentOptions }),
        ...(args.name === null ? {} : { name: args.name }),
        maxDepth: args.maxDepth ?? MAX_DEPTH_FALLBACK,
      });

      return { kind: 'activation', name: started.name };
    },
  };
}

export { TOOL_NAME };