/** A request handed to an agent. */
export interface AgentRequest {
  /** Free-form user input for the agent to act on. */
  readonly input: string;
}

/** The result an agent returns after handling a request. */
export interface AgentResponse {
  /** Identifier of the agent that produced the response. */
  readonly agent: string;
  /** The agent's textual output. */
  readonly output: string;
}

/** A named unit of behavior that transforms an input string into an output. */
export interface Agent {
  /** Stable, URL-safe identifier used to address the agent. */
  readonly id: string;
  /** Human-readable description of what the agent does. */
  readonly description: string;
  /** Handle a request and produce a response. */
  handle(request: AgentRequest): Promise<AgentResponse> | AgentResponse;
}

/** Raised when an agent cannot process the given input. */
export class AgentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AgentError";
  }
}
