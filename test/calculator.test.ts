import { describe, expect, it } from "vitest";

import { calculatorAgent, evaluate } from "../src/agents/calculator.js";
import { AgentError } from "../src/agents/types.js";

describe("evaluate", () => {
  it("handles basic arithmetic", () => {
    expect(evaluate("1 + 2")).toBe(3);
    expect(evaluate("10 - 4")).toBe(6);
    expect(evaluate("6 * 7")).toBe(42);
    expect(evaluate("9 / 3")).toBe(3);
  });

  it("respects operator precedence", () => {
    expect(evaluate("2 + 3 * 4")).toBe(14);
    expect(evaluate("2 * 3 + 4")).toBe(10);
  });

  it("respects parentheses", () => {
    expect(evaluate("2 * (3 + 4)")).toBe(14);
    expect(evaluate("(1 + 2) * (3 + 4)")).toBe(21);
  });

  it("supports decimals", () => {
    expect(evaluate("0.5 + 0.25")).toBe(0.75);
  });

  it("throws on division by zero", () => {
    expect(() => evaluate("1 / 0")).toThrow(AgentError);
  });

  it("throws on empty and malformed input", () => {
    expect(() => evaluate("")).toThrow(AgentError);
    expect(() => evaluate("1 +")).toThrow(AgentError);
    expect(() => evaluate("(1 + 2")).toThrow(AgentError);
    expect(() => evaluate("1 $ 2")).toThrow(AgentError);
  });
});

describe("calculatorAgent", () => {
  it("returns a string result", async () => {
    const response = await calculatorAgent.handle({ input: "2 * (3 + 4)" });
    expect(response).toEqual({ agent: "calculator", output: "14" });
  });
});
