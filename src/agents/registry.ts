import { calculatorAgent } from "./calculator.js";
import { echoAgent } from "./echo.js";
import type { Agent } from "./types.js";

/** In-memory registry that resolves agents by their id. */
export class AgentRegistry {
  private readonly agents = new Map<string, Agent>();

  constructor(agents: Agent[] = []) {
    for (const agent of agents) {
      this.register(agent);
    }
  }

  register(agent: Agent): void {
    if (this.agents.has(agent.id)) {
      throw new Error(`Agent already registered: ${agent.id}`);
    }
    this.agents.set(agent.id, agent);
  }

  get(id: string): Agent | undefined {
    return this.agents.get(id);
  }

  list(): Agent[] {
    return [...this.agents.values()];
  }
}

/** Registry preloaded with the built-in agents. */
export function createDefaultRegistry(): AgentRegistry {
  return new AgentRegistry([echoAgent, calculatorAgent]);
}
