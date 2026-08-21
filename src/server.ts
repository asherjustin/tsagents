import Fastify, { type FastifyInstance } from "fastify";

import { AgentRegistry, createDefaultRegistry } from "./agents/registry.js";
import { AgentError } from "./agents/types.js";

export interface BuildServerOptions {
  /** Registry of agents to expose. Defaults to the built-in agents. */
  registry?: AgentRegistry;
  /** Fastify logger toggle. Defaults to false (quiet) for tests. */
  logger?: boolean;
}

/** Build a configured Fastify instance without listening on a port. */
export function buildServer(options: BuildServerOptions = {}): FastifyInstance {
  const registry = options.registry ?? createDefaultRegistry();
  const app = Fastify({ logger: options.logger ?? false });

  app.get("/health", () => ({ status: "ok" }));

  app.get("/agents", () =>
    registry.list().map((agent) => ({ id: agent.id, description: agent.description })),
  );

  app.post<{ Params: { id: string }; Body: { input?: unknown } }>(
    "/agents/:id/run",
    async (request, reply) => {
      const agent = registry.get(request.params.id);
      if (!agent) {
        return reply.code(404).send({ error: `Unknown agent: ${request.params.id}` });
      }

      const input = request.body?.input;
      if (typeof input !== "string") {
        return reply.code(400).send({ error: "Body must include a string field 'input'." });
      }

      try {
        const response = await agent.handle({ input });
        return reply.code(200).send(response);
      } catch (error) {
        if (error instanceof AgentError) {
          return reply.code(422).send({ error: error.message });
        }
        throw error;
      }
    },
  );

  return app;
}
