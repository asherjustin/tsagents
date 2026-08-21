import { createDefaultRegistry } from "./agents/registry.js";
import { AgentError } from "./agents/types.js";

/** Minimal CLI: `tsagents <agent-id> <input...>`. */
async function main(argv: string[]): Promise<number> {
  const [id, ...rest] = argv;
  const registry = createDefaultRegistry();

  if (!id || id === "--help" || id === "-h") {
    process.stdout.write("Usage: tsagents <agent-id> <input>\n\nAvailable agents:\n");
    for (const agent of registry.list()) {
      process.stdout.write(`  ${agent.id.padEnd(12)} ${agent.description}\n`);
    }
    return id ? 0 : 1;
  }

  const agent = registry.get(id);
  if (!agent) {
    process.stderr.write(`Unknown agent: ${id}\n`);
    return 1;
  }

  try {
    const response = await agent.handle({ input: rest.join(" ") });
    process.stdout.write(`${response.output}\n`);
    return 0;
  } catch (error) {
    if (error instanceof AgentError) {
      process.stderr.write(`Error: ${error.message}\n`);
      return 2;
    }
    throw error;
  }
}

main(process.argv.slice(2))
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    process.stderr.write(`${String(error)}\n`);
    process.exit(1);
  });
