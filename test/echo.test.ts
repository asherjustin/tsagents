import { describe, expect, it } from "vitest";

import { echoAgent } from "../src/agents/echo.js";

describe("echoAgent", () => {
  it("trims and returns the input", async () => {
    const response = await echoAgent.handle({ input: "  hello world  " });
    expect(response).toEqual({ agent: "echo", output: "hello world" });
  });
});
