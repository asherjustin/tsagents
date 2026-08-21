import type { Agent, AgentRequest, AgentResponse } from "./types.js";

/** An agent that echoes its input back, trimmed. Useful as a smoke test. */
export const echoAgent: Agent = {
  id: "echo",
  description: "Returns the input unchanged (trimmed).",
  handle(request: AgentRequest): AgentResponse {
    return { agent: this.id, output: request.input.trim() };
  },
};
